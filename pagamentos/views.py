from django.conf import settings
from django.shortcuts import get_object_or_404, render

from pessoas.models import Pessoa

from .services import gerar_pix_copia_e_cola, gerar_qr_code_pix_svg


def contribuir(request, pessoa_id):
    pessoa = get_object_or_404(Pessoa, pk=pessoa_id, ativo=True)
    cidade_recebedor = getattr(settings, "PIX_CIDADE_RECEBEDOR", "")
    pix_copia_e_cola = None
    qr_code_svg_base64 = None

    if cidade_recebedor:
        try:
            pix_copia_e_cola = gerar_pix_copia_e_cola(pessoa, cidade_recebedor)
            qr_code_svg_base64 = gerar_qr_code_pix_svg(pix_copia_e_cola)
        except ValueError:
            pix_copia_e_cola = None
            qr_code_svg_base64 = None

    return render(
        request,
        "pagamentos/contribuir.html",
        {
            "pessoa": pessoa,
            "pix_copia_e_cola": pix_copia_e_cola,
            "qr_code_svg_base64": qr_code_svg_base64,
        },
    )
