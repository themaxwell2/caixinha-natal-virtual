"""Serviços para montar dados de iniciação Pix."""

import base64
import unicodedata

import qrcode
from qrcode.image.svg import SvgPathFillImage


def _campo_emv(identificador: str, valor: str) -> str:
    """Monta um campo TLV do padrão EMV/BR Code usando caracteres ASCII."""
    if len(identificador) != 2 or not identificador.isdigit():
        raise ValueError("O identificador do campo EMV deve ter dois dígitos.")

    try:
        valor.encode("ascii")
    except UnicodeEncodeError as erro:
        raise ValueError("O campo EMV deve conter somente caracteres ASCII.") from erro

    if not 1 <= len(valor) <= 99:
        raise ValueError("O campo EMV deve ter entre 1 e 99 caracteres.")

    return f"{identificador}{len(valor):02d}{valor}"


def _texto_emv(texto: str, *, campo: str, limite: int, maiusculo: bool = False) -> str:
    """Remove acentos e valida texto de nome/cidade para o BR Code."""
    texto_ascii = (
        unicodedata.normalize("NFKD", texto)
        .encode("ascii", "ignore")
        .decode("ascii")
    )
    texto_ascii = " ".join(texto_ascii.split())
    if maiusculo:
        texto_ascii = texto_ascii.upper()

    if not texto_ascii:
        raise ValueError(f"{campo} não pode ficar vazio após a normalização.")
    if len(texto_ascii) > limite:
        raise ValueError(f"{campo} deve ter no máximo {limite} caracteres ASCII.")
    if any(ord(caractere) < 32 or ord(caractere) > 126 for caractere in texto_ascii):
        raise ValueError(f"{campo} contém caracteres não permitidos no BR Code.")

    return texto_ascii


def _crc16_ccitt(texto: str) -> str:
    """Calcula CRC16-CCITT (polinômio 0x1021, inicial 0xFFFF)."""
    crc = 0xFFFF
    for byte in texto.encode("ascii"):
        crc ^= byte << 8
        for _ in range(8):
            if crc & 0x8000:
                crc = ((crc << 1) ^ 0x1021) & 0xFFFF
            else:
                crc = (crc << 1) & 0xFFFF
    return f"{crc:04X}"


def gerar_pix_copia_e_cola(pessoa, cidade_recebedor: str) -> str:
    """Gera Pix Copia e Cola estático, individual e sem valor fixado.

    A pessoa precisa ser ativa. ``cidade_recebedor`` deve ser o município
    correspondente à conta Pix da pessoa; não é definido um valor padrão.
    """
    if not pessoa.ativo:
        raise ValueError("Não é possível gerar um novo Pix para uma pessoa inativa.")

    chave_pix = pessoa.chave_pix
    if not chave_pix or chave_pix != chave_pix.strip():
        raise ValueError("A chave Pix está vazia ou contém espaços nas extremidades.")
    if len(chave_pix) > 77:
        raise ValueError("A chave Pix excede o limite de 77 caracteres do BR Code.")
    try:
        chave_pix.encode("ascii")
    except UnicodeEncodeError as erro:
        raise ValueError("A chave Pix deve conter somente caracteres ASCII.") from erro
    if any(ord(caractere) < 33 or ord(caractere) > 126 for caractere in chave_pix):
        raise ValueError("A chave Pix contém caracteres não permitidos no BR Code.")

    nome = _texto_emv(pessoa.nome, campo="Nome do recebedor", limite=25)
    cidade = _texto_emv(
        cidade_recebedor,
        campo="Município do recebedor",
        limite=15,
        maiusculo=True,
    )

    conta_pix = _campo_emv("00", "br.gov.bcb.pix") + _campo_emv("01", chave_pix)
    dados_adicionais = _campo_emv("05", "***")

    payload = "".join(
        (
            _campo_emv("00", "01"),
            _campo_emv("26", conta_pix),
            _campo_emv("52", "0000"),
            _campo_emv("53", "986"),
            _campo_emv("58", "BR"),
            _campo_emv("59", nome),
            _campo_emv("60", cidade),
            _campo_emv("62", dados_adicionais),
            "6304",
        )
    )

    return f"{payload}{_crc16_ccitt(payload)}"


def gerar_qr_code_pix_svg(payload: str) -> str:
    """Gera o QR Code Pix como SVG codificado em Base64 para uso no HTML."""
    codigo = qrcode.QRCode(
        error_correction=qrcode.constants.ERROR_CORRECT_M,
        box_size=8,
        border=4,
    )
    codigo.add_data(payload)
    codigo.make(fit=True)

    imagem_svg = codigo.make_image(image_factory=SvgPathFillImage)
    return base64.b64encode(imagem_svg.to_string()).decode("ascii")
