from django.contrib import admin
from django.db.models import Sum
from django.utils.formats import number_format
from django.utils.html import format_html

from .models import Recebimento


@admin.register(Recebimento)
class RecebimentoAdmin(admin.ModelAdmin):
    change_list_template = "admin/pagamentos/recebimento/change_list.html"
    list_display = ("pessoa", "valor", "data_recebimento", "criado_em")
    search_fields = ("pessoa__nome",)
    list_filter = ("data_recebimento",)
    ordering = ("-data_recebimento",)

    def has_delete_permission(self, request, obj=None):
        return False

    def changelist_view(self, request, extra_context=None):
        contexto = extra_context or {}
        total_geral = Recebimento.objects.aggregate(total=Sum("valor"))["total"]
        contexto["total_geral"] = format_html(
            "R$ {}", number_format(total_geral or 0, decimal_pos=2)
        )
        return super().changelist_view(request, extra_context=contexto)
