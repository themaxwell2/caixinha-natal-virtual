# Caixinha de Natal Virtual

Aplicação Django para apresentar participantes ativos, gerar Pix estático individual sem valor fixado e registrar recebimentos confirmados manualmente.

## Tecnologias

- Python 3.12.10
- Django 6.1.3
- SQLite
- `qrcode` 8.2 para gerar QR Codes SVG localmente
- HTML, CSS e JavaScript

## Desenvolvimento local no Windows

No PowerShell, na pasta do projeto:

```powershell
py -3.12 -m venv .venv
.\.venv\Scripts\Activate.ps1
python -m pip install -r requirements.txt
python manage.py migrate
python manage.py createsuperuser
python manage.py runserver
```

O servidor `runserver` é somente para desenvolvimento. A configuração local mantém `DEBUG=True` por padrão e aceita `localhost` e o endereço de rede configurado para testes.

## Administração

Acesse `/admin/` com uma conta de administrador. Cadastre participantes e suas chaves Pix. Os recebimentos devem ser registrados somente após confirmação no extrato bancário. O Admin mostra totais por participante e total geral; os recebimentos não podem ser excluídos.

## Configuração para publicação

Use `config.settings_production` como `DJANGO_SETTINGS_MODULE` no processo de produção. No PythonAnywhere, mantenha as variáveis em um `.env` privado na pasta do projeto; `.env.example` é só um modelo. Não coloque valores secretos no README, no Git ou em mensagens.

| Variável | Finalidade |
| --- | --- |
| `DJANGO_SETTINGS_MODULE` | Use `config.settings_production` em produção. |
| `DJANGO_SECRET_KEY` | Chave aleatória e privada, exclusiva da publicação. |
| `DJANGO_ALLOWED_HOSTS` | Domínios permitidos, separados por vírgula e sem protocolo. |
| `DJANGO_CSRF_TRUSTED_ORIGINS` | Origens confiáveis, separadas por vírgula e com `https://`. |
| `PIX_CIDADE_RECEBEDOR` | Cidade usada no BR Code; padrão `MACAE`. |
| `DJANGO_SECURE_HSTS_SECONDS` | HSTS; mantenha `0` até confirmar HTTPS no domínio. |
| `DJANGO_SECURE_HSTS_INCLUDE_SUBDOMAINS` | HSTS para subdomínios; habilite somente se todos usarem HTTPS. |
| `DJANGO_SECURE_HSTS_PRELOAD` | Pré-carregamento HSTS; habilite somente após revisar os requisitos do domínio. |
| `DJANGO_EMAIL_*` | Configuração SMTP; necessária somente se o sistema for enviar e-mails. |

Gere uma chave nova para produção e salve-a diretamente no ambiente do servidor. A configuração de produção exige uma chave com pelo menos 50 caracteres e domínios explícitos; ela força `DEBUG=False`, redirecionamento para HTTPS e cookies seguros. O HSTS permanece desligado até o HTTPS ser confirmado. A chave de desenvolvimento anterior estava no arquivo de configurações; não a reutilize.

Depois de configurar o endereço da hospedagem, HTTPS e variáveis, selecione `config.settings_production` e execute no ambiente de publicação:

```text
python manage.py check --deploy
python manage.py migrate
python manage.py collectstatic --noinput
```

O Django `runserver` não deve atender tráfego público. O ambiente precisa fornecer um servidor WSGI/ASGI de produção e servir os arquivos coletados em `STATIC_ROOT` por um servidor ou serviço de arquivos estáticos. Se houver proxy HTTPS, a configuração de protocolo confiável deve ser feita conforme o provedor escolhido; ela não deve ser presumida antes de definir a arquitetura.

## Banco de dados

SQLite permanece como banco inicial. Antes da publicação, confirme que a hospedagem oferece armazenamento persistente para `db.sqlite3` e configure cópias de segurança. Um sistema de arquivos temporário pode apagar o banco ao reiniciar ou publicar uma nova versão.

## Estado da publicação

O projeto está preparado para PythonAnywhere, mas ainda não está publicado. Faltam configurar a conta, o subdomínio, as variáveis privadas, o banco no servidor, os arquivos estáticos e os backups.

## Implantação no PythonAnywhere

O PythonAnywhere fornece HTTPS para endereços `pythonanywhere.com`. A conta Developer permite uma aplicação e custa US$ 10 por mês. Não é necessário comprar domínio próprio.

1. Crie uma aplicação pela aba **Web**, usando **Manual configuration** e Python 3.12. Use o endereço padrão `seuusuario.pythonanywhere.com` ou um subdomínio oferecido pela conta.
2. Disponibilize o repositório em `~/caixinha-natal-virtual` e crie um ambiente virtual Python 3.12. Instale as dependências com `pip install -r requirements.txt`.
3. Copie `.env.example` para `.env` no servidor. Edite `DJANGO_SECRET_KEY` com uma chave aleatória gerada no próprio servidor. Defina `DJANGO_ALLOWED_HOSTS` com o host exato da aplicação e `DJANGO_CSRF_TRUSTED_ORIGINS` com a origem HTTPS correspondente. Restrinja o arquivo com `chmod 600 .env`; ele é ignorado pelo Git.
4. Na configuração WSGI criada pelo PythonAnywhere, use o diretório do projeto e defina `DJANGO_SETTINGS_MODULE` como `config.settings_production` antes de chamar `get_wsgi_application()`.
5. No console Bash, ative o ambiente virtual e defina `DJANGO_SETTINGS_MODULE=config.settings_production`. Execute `python manage.py check --deploy`, `python manage.py migrate`, `python manage.py createsuperuser` e `python manage.py collectstatic --noinput`.
6. Na aba **Web**, associe o ambiente virtual, configure o mapeamento estático `/static/` para a pasta `staticfiles` do projeto e recarregue a aplicação.

O banco SQLite do servidor será uma instalação nova: `db.sqlite3` é ignorado pelo Git e os cadastros locais não são publicados junto com o código. Cadastre os dados reais pelo Admin depois de validar o site. Faça cópias de segurança do banco no servidor.
