# Oral Detective | UFPB

Designed by Professor Paulo Bonan, Federal University of Paraíba (UFPB).

## Teste individual
Abra Oral_Detective_70.html no Chrome. Use dados fictícios. Os cadastros locais ficam neste navegador e não migram para o servidor.

## Acesso pela internet
1. Extraia o ZIP e crie um repositório privado em https://github.com/new . Em Add file > Upload files, envie Oral_Detective_70.html, server.cjs, render.yaml e README.md diretamente na raiz do repositório. Confirme em Commit changes. Nunca envie classroom.json ou senhas.
2. Em https://dashboard.render.com selecione New > Blueprint, conecte o repositório privado, escolha a branch principal e o arquivo render.yaml na raiz.
3. Defina PROFESSOR_PASSWORD com uma senha exclusiva do professor de 16 a 128 caracteres, diferente da senha da turma. Nunca compartilhe a senha do professor. Preencha CLASS_PASSWORD com uma senha exclusiva de entrada para a turma. Use pelo menos 16 caracteres ASCII, sem acentos. Não use sua senha pessoal. Confira os custos do serviço Starter e do disco de 1 GB antes de confirmar. Caso o nome já esteja em uso, altere name no serviço do render.yaml e repita.
4. Após o deploy, abra o serviço e copie o endereço HTTPS terminado em .onrender.com. Compartilhe o link e, por canal separado, o acesso de entrada. O usuário é class e a senha é a CLASS_PASSWORD. Esta barreira restringe o acesso às imagens. A autenticação individual ocorre em seguida.
5. No app, use Sign in com paulo.bonan@academico.ufpb.br e a senha PROFESSOR_PASSWORD. A conta é criada pelo servidor. Copie Class code. Os alunos escolhem New student, preenchem seus dados e inserem o código. Para conferir o desempenho, abra Class dashboard > Refresh e clique no nome. Teste primeiro em janela privada com uma conta fictícia.
6. O navegador pode lembrar a senha coletiva. Ao utilizar equipamentos compartilhados, use uma janela privada, clique em Sign out e feche todas as janelas privadas ao sair.

## Servidor institucional
Use Node.js 24, uma instância, proxy HTTPS, SECURE=1, PROFESSOR_PASSWORD, CLASS_PASSWORD e DATA_DIR apontando para uma pasta privada persistente e gravável. Execute node server.cjs. O padrão local é 127.0.0.1:3000. Não sirva a pasta inteira. Não use hospedagem estática para sincronizar contas. Faça backups protegidos.

## Limites do piloto
O painel é exclusivo da conta de Paulo Bonan. O servidor usa senha privada, sem validação da caixa de e-mail. Para mudar a senha, altere PROFESSOR_PASSWORD e reinicie. As sessões docentes expiram a cada reinício. O modo offline permite prática individual sem painel docente. O painel mostra apenas alunos vinculados pelo código e partidas concluídas.

Para atualizar um servidor existente, faça backup do classroom.json, mantenha o disco e configure a nova variável antes de reiniciar. O código da conta docente autorizada é preservado. Outras contas docentes ficam bloqueadas e suas turmas não são transferidas automaticamente. Se o endereço reservado pertencer a um aluno, resolva o conflito antes de iniciar. Verifique as autorizações de uso das imagens e dos dados antes da publicação.
