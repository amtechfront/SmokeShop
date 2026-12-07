"""
api_failover.py - Failover automático entre 2 chaves de API de modelos.

Uso como módulo:
    from api_failover import APIKeyFailover, APIFailoverError

    failover = APIKeyFailover()  # lê API_KEY_1 e API_KEY_2 do .env / ambiente

    def minha_requisicao(api_key: str):
        # sua funcao que faz a requisicao HTTP real usando api_key
        # deve levantar excecao em caso de falha (requests, httpx, etc.)
        ...

    resultado = failover.execute(minha_requisicao)

Uso via CLI:
    python api_failover.py --status   # mostra qual chave estaria ativa
    python api_failover.py --test     # simula falha na Chave 1 e sucesso na Chave 2
"""

from __future__ import annotations

import json
import logging
import os
import sys
import time
from pathlib import Path
from typing import Any, Callable, Optional

logger = logging.getLogger("api_failover")

# Códigos de status HTTP considerados recuperáveis (gatilho de failover)
RECOVERABLE_STATUS_CODES = frozenset({401, 402, 403, 429, 500, 502, 503, 504})


class APIFailoverError(Exception):
    """Erro levantado quando ambas as chaves falham."""


def _mask_key(key: Optional[str]) -> str:
    """Retorna máscara da chave para logs (nunca expõe o valor real)."""
    if not key:
        return "não configurada"
    visible = key[-4:] if len(key) >= 4 else key
    return f"...{visible}"


def _is_recoverable(exc: Exception) -> bool:
    """Verifica se a exceção é um erro recuperável que justifica failover."""
    # HTTP com status code (requests, httpx, urllib, etc.)
    response = getattr(exc, "response", None)
    if response is not None:
        status = getattr(response, "status_code", None)
        if status is not None and status in RECOVERABLE_STATUS_CODES:
            return True

    # Nome da classe de exceção (timeout / rede)
    exc_name = type(exc).__name__
    recoverable_names = {
        "Timeout",
        "ConnectTimeout",
        "ReadTimeout",
        "ConnectionError",
        "ProxyError",
        "HTTPError",
        "URLError",
        "SocketTimeout",
    }
    if exc_name in recoverable_names:
        return True

    # Mensagem de erro contendo palavras-chave de rede/timeout
    exc_msg = str(exc).lower()
    if any(word in exc_msg for word in ("timeout", "connection", "network", "unreachable", "refused")):
        return True

    return False


class APIKeyFailover:
    """
    Failover automático entre Chave 1 (primária) e Chave 2 (fallback).

    Parâmetros:
        key1_env: nome da variável de ambiente da Chave 1 (padrão: API_KEY_1)
        key2_env: nome da variável de ambiente da Chave 2 (padrão: API_KEY_2)
        cooldown_seconds: tempo de cooldown da Chave 1 após 429/quota (padrão: 60s)
        state_file: caminho do arquivo de estado local (padrão: .api-failover-state.json)
        load_dotenv_: se True, tenta carregar .env via python-dotenv (opcional)
    """

    def __init__(
        self,
        key1_env: str = "API_KEY_1",
        key2_env: str = "API_KEY_2",
        cooldown_seconds: int = 60,
        state_file: str = ".api-failover-state.json",
        load_dotenv_: bool = True,
    ):
        if load_dotenv_:
            try:
                from dotenv import load_dotenv as _load_dotenv
                _load_dotenv()
            except Exception:
                pass  # dotenv não instalado; lê direto do os.environ

        self.key1 = os.getenv(key1_env)
        self.key2 = os.getenv(key2_env)
        self.cooldown_seconds = cooldown_seconds
        self.state_file = Path(state_file)
        self.state = self._load_state()

        if not self.key1:
            raise APIFailoverError(f"Variável de ambiente '{key1_env}' não encontrada.")
        if not self.key2:
            raise APIFailoverError(f"Variável de ambiente '{key2_env}' não encontrada.")

    # ------------------------------------------------------------------ #
    # Persistência de estado (cooldown)
    # ------------------------------------------------------------------ #
    def _load_state(self) -> dict:
        try:
            if self.state_file.exists():
                return json.loads(self.state_file.read_text(encoding="utf-8"))
        except Exception:
            pass
        return {}

    def _save_state(self) -> None:
        try:
            self.state_file.write_text(
                json.dumps(self.state, indent=2, ensure_ascii=False),
                encoding="utf-8",
            )
        except Exception as exc:
            logger.debug(f"Não foi possível salvar estado: {exc}")

    def _cooldown_active(self, chave: str) -> bool:
        entry = self.state.get(chave, {})
        until = entry.get("cooldown_until", 0)
        return time.time() < until

    def _set_cooldown(self, chave: str) -> None:
        self.state[chave] = {"cooldown_until": time.time() + self.cooldown_seconds}
        self._save_state()

    def _clear_cooldown(self, chave: str) -> None:
        if chave in self.state:
            del self.state[chave]
            self._save_state()

    # ------------------------------------------------------------------ #
    # API principal
    # ------------------------------------------------------------------ #
    def execute(self, request_fn: Callable[[str], Any]) -> Any:
        """
        Executa request_fn(api_key). Tenta Chave 1 primeiro; se falhar com erro
        recuperável, pula para Chave 2 na mesma execução de forma transparente.

        Parâmetros:
            request_fn: função que recebe a API key (str) e faz a requisição real.
                        Deve levantar exceção em caso de falha.

        Retorna:
            O resultado de request_fn com a chave que funcionou.

        Levanta:
            APIFailoverError: se ambas as chaves falharem.
        """
        # --- Chave 1 (primária) ---
        if not self._cooldown_active("chave1"):
            try:
                resultado = request_fn(self.key1)
                self._clear_cooldown("chave1")
                logger.info(f"Requisição OK com Chave 1 ({_mask_key(self.key1)})")
                return resultado
            except Exception as exc:
                if _is_recoverable(exc):
                    logger.warning(
                        f"Chave 1 falhou ({_mask_key(self.key1)}) — cooldown {self.cooldown_seconds}s"
                    )
                    self._set_cooldown("chave1")
                else:
                    raise

        # --- Chave 2 (fallback) ---
        try:
            resultado = request_fn(self.key2)
            self._clear_cooldown("chave2")
            logger.info(f"Requisição OK com Chave 2 ({_mask_key(self.key2)})")
            return resultado
        except Exception as exc:
            if _is_recoverable(exc):
                logger.error(
                    f"Chave 2 também falhou ({_mask_key(self.key2)}). Ambas indisponíveis."
                )
            raise APIFailoverError(
                "Ambas as chaves de API falharam. Verifique cota, saldo e conectividade."
            ) from exc

    def status(self) -> dict:
        """Retorna dicionário com o estado atual (sem expor valores das chaves)."""
        return {
            "chave1_configurada": bool(self.key1),
            "chave2_configurada": bool(self.key2),
            "chave1_em_cooldown": self._cooldown_active("chave1"),
            "chave2_em_cooldown": self._cooldown_active("chave2"),
            "cooldown_segundos": self.cooldown_seconds,
            "estado_arquivo": str(self.state_file),
        }


# ---------------------------------------------------------------------- #
# CLI de teste
# ---------------------------------------------------------------------- #
def main() -> None:
    import argparse

    parser = argparse.ArgumentParser(description="Teste de failover de API keys")
    parser.add_argument("--test", action="store_true", help="Simula falha na Chave 1 e sucesso na Chave 2")
    parser.add_argument("--status", action="store_true", help="Mostra status das chaves (mascarado)")
    parser.add_argument("--key1-env", default="API_KEY_1", help="Nome da variável de ambiente da Chave 1")
    parser.add_argument("--key2-env", default="API_KEY_2", help="Nome da variável de ambiente da Chave 2")
    parser.add_argument("--cooldown", type=int, default=60, help="Cooldown da Chave 1 em segundos")
    args = parser.parse_args()

    logging.basicConfig(level=logging.INFO, format="%(levelname)s:%(name)s:%(message)s")

    try:
        failover = APIKeyFailover(
            key1_env=args.key1_env,
            key2_env=args.key2_env,
            cooldown_seconds=args.cooldown,
        )
    except APIFailoverError as exc:
        print(f"ERRO: {exc}")
        sys.exit(1)

    if args.status:
        st = failover.status()
        print("=== Status do Failover ===")
        print(f"Chave 1 configurada: {'Sim' if st['chave1_configurada'] else 'Não'} ({_mask_key(failover.key1)})")
        print(f"Chave 2 configurada: {'Sim' if st['chave2_configurada'] else 'Não'} ({_mask_key(failover.key2)})")
        print(f"Chave 1 em cooldown: {'Sim' if st['chave1_em_cooldown'] else 'Não'}")
        print(f"Chave 2 em cooldown: {'Sim' if st['chave2_em_cooldown'] else 'Não'}")
        print(f"Cooldown: {st['cooldown_segundos']}s")
        print(f"Arquivo de estado: {st['estado_arquivo']}")
        return

    if args.test:
        chamadas = {"n": 0}

        def requisicao_teste(api_key: str):
            """Simula: Chave 1 falha (timeout), Chave 2 responde com sucesso."""
            chamadas["n"] += 1
            if chamadas["n"] == 1:
                raise TimeoutError("Simulação: Chave 1 indisponível (timeout de rede)")
            return {"ok": True, "fonte": "chave2_via_failover", "chave_usada_mascara": _mask_key(api_key)}

        print("=== Teste de Failover ===")
        print(f"Chave 1: {_mask_key(failover.key1)}")
        print(f"Chave 2: {_mask_key(failover.key2)}")
        print()
        try:
            resultado = failover.execute(requisicao_teste)
            print(f"SUCESSO! Resposta: {resultado}")
            print("-> O failover pulou da Chave 1 para a Chave 2 de forma transparente.")
        except APIFailoverError as exc:
            print(f"FALHA TOTAL: {exc}")
        return

    parser.print_help()


if __name__ == "__main__":
    main()
