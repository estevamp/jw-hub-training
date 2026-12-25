(function (global) {
  'use strict';

  let language = 'en';
  const PT = {
    'Caleb': 'Pedrinho', 'Caleb Test': 'Pedrinho Test', 'Daniel Sample': 'Daniel Exemplo', 'Secretary': 'Secretário',
    'Would you like to learn more about the Bible?': 'Gostaria de conhecer mais sobre a Bíblia?',
    'JW Hub Applications Training': 'Treinamento de petições do JW Hub',
    'Actions': 'Ações', 'Joystick': 'Joystick', 'Vertical mode': 'Modo vertical',
    'Sound: On': 'Som: ligado', 'Sound: Off': 'Som: desligado', 'Reset progress': 'Redefinir progresso',
    'Village map. Walk along the road, tap a building to walk there, or drag the on-screen joystick to move.': 'Mapa da vila. Caminhe pela estrada, toque em um prédio para ir até ele ou arraste o joystick na tela para se mover.',
    'This place is still locked. Create the account first.': 'Esse lugar ainda está trancado. Primeiro, crie a conta.',
    'This place is still locked. Log in first.': 'Esse lugar ainda está trancado. Primeiro, entre com seu login.',
    'Interact': 'Interagir', 'Interact (E)': 'Interagir (E)', 'Talk to a nearby person': 'Falar com alguém próximo', 'Movement joystick': 'Joystick de movimento',
    'Choose a character': 'Escolher personagem', 'Switch character': 'Trocar personagem',
    'Hint': 'Dica', 'Play as': 'Jogar como', '(keys 1 to 4)': '(teclas 1 a 4)', 'Progress': 'Progresso',
    'Close': 'Fechar', 'Back': 'Voltar', 'Next': 'Avançar',
    'Create your account': 'Crie sua conta', 'Log in': 'Entrar',
    'Enter': 'Entrar', 'Enter Home Page': 'Entrar na página inicial', 'Create Account': 'Criar conta',
    'Create demo account automatically': 'Criar conta de demonstração automaticamente',
    'Create an account automatically with a passkey (skip this step)': 'Criar uma conta automaticamente com passkey (pular esta etapa)',
    'Training passkey QR code': 'QR code de demonstração da passkey',
    'Account Registration Desk': 'Guichê de Cadastro', 'My Account Boulevard': 'Boulevard da Minha Conta',
    'Home Page Space': 'Espaço Home Page',
    'Create Application': 'Criar petição', 'Create account automatically': 'Criar conta automaticamente',
    'form': 'formulário',
    'Donate': 'Donativos', 'Phone approved the passkey sign-in.': 'O celular aprovou o acesso com passkey.',
    'Demo account ready with a passkey. Walk to the gate to continue.': 'Conta de demonstração criada com passkey. Caminhe até o portão para continuar.',
    'This is a training demonstration. No donations are collected or processed here.': 'Esta é uma demonstração de treinamento. Nenhuma doação é recebida ou processada aqui.',
    'Account created': 'Conta criada', 'Leave through the gate': 'Sair pelo portão',
    'Leave through the gate?': 'Sair pelo portão?', 'Leave Home Page': 'Sair da página inicial',
    'Stay on Home Page': 'Continuar na página inicial',
    'Entrance Gate': 'Portão de Entrada', 'Welcome to the entrance plaza': 'Bem-vindo à praça de entrada',
    'Create an account, then enter through the gate.': 'Crie uma conta e depois entre pelo portão.',
    'Enter through the gate': 'Entrar pelo portão',
    'Enter through the gate to visit the Home Page.': 'Entre pelo portão para visitar a página inicial.',
    'Enter through the gate with Caleb\'s passkey, or use the password and MFA confirmation code.': 'Entre pelo portão com a passkey de Pedrinho ou use a senha e o código de confirmação MFA.',
    'A passkey can confirm a sign-in on another device. Password sign-in uses MFA as a second check.': 'A passkey pode confirmar o acesso em outro dispositivo. O acesso com senha usa MFA como segunda verificação.',
    'Confirmation code did not arrive': 'O código de confirmação não chegou',
    'Check that the email address or phone number is correct, look in spam or junk messages, then wait a few minutes and try again.': 'Confira se o endereço de e-mail ou o número de telefone está correto e verifique as pastas de spam e lixo eletrônico. Depois, aguarde alguns minutos e tente novamente.',
    'The agent is ready to hand the case over. Close this message, select Help Desk yourself, then walk to the computer.': 'O atendente está pronto para passar o caso a você. Feche esta mensagem, selecione Suporte e caminhe até o computador.',
    'Caleb has a passkey. Scan this training QR with the simulated phone to sign in.': 'Pedrinho tem uma passkey. Escaneie este QR de treinamento com o celular simulado para entrar.',
    'jw.org · Training sign-in': 'jw.org · Acesso de treinamento',
    'Simulate approval on phone': 'Simular aprovação no celular', 'Use password instead': 'Usar senha', 'Use passkey': 'Usar passkey',
    'Approve the sign-in on the simulated phone first.': 'Primeiro, aprove o acesso no celular simulado.',
    'Enter Caleb\'s username and password.': 'Digite o nome de usuário e a senha de Pedrinho.',
    'Enter the 6-digit MFA confirmation code sent to Caleb.': 'Digite o código MFA de 6 dígitos enviado para Pedrinho.',
    'Simulated MFA message (training)': 'Mensagem MFA simulada (treinamento)',
    'Your confirmation code is:': 'Seu código de confirmação é:',
    'Multi-factor authentication adds a second check after the password.': 'A autenticação multifator adiciona uma segunda verificação depois da senha.',
    'That code doesn\'t match. Check the message above and try again.': 'Esse código não corresponde. Confira a mensagem acima e tente novamente.',
    'Would Caleb like to set up a passkey for faster sign-in at the gate?': 'Pedrinho gostaria de configurar uma passkey para entrar mais rapidamente pelo portão?',
    'Set up a passkey': 'Configurar uma passkey', 'Not now; use password and MFA': 'Agora não; usar senha e MFA',
    'This is a local training simulation. No real passkey is created.': 'Esta é uma simulação de treinamento local. Nenhuma passkey real será criada.',
    'Now that Caleb has an account, enter through the gate using a passkey or password and confirmation code.': 'Agora que Pedrinho tem uma conta, entre pelo portão usando passkey ou senha e código de confirmação.',
    'Create Caleb\'s account before entering through the gate.': 'Crie a conta de Pedrinho antes de entrar pelo portão.',
    'The account is locked. Reset training progress before trying again.': 'A conta está bloqueada. Redefina o treinamento antes de tentar novamente.',
    'Do you want to leave the Home Page and return to the entrance plaza? Your training progress and signed-in session will be kept.': 'Deseja sair da página inicial e voltar à praça de entrada? Seu progresso e sua sessão conectada serão mantidos.',
    'Do you want to leave the plaza and return to the entrance? Your training progress and signed-in session will be kept.': 'Deseja sair da praça e voltar à entrada? Seu progresso e sua sessão conectada serão mantidos.',
    'Stay in the plaza': 'Ficar na praça',
    'The Help Desk is ready. Select Help Desk using the character buttons, then walk to the computer.': 'O Suporte está pronto. Selecione Suporte pelos botões de personagem e depois vá até o computador.',
    'Select Help Desk below, then head to: Computer': 'Selecione Suporte abaixo e depois vá até: Computador',
    'Select Help Desk using the character buttons below, then walk to the Computer.': 'Selecione Suporte pelos botões de personagem abaixo e depois vá até o computador.',
    'Request More Access on JW Hub': 'Solicitar mais acesso no JW Hub',
    'Submit an application': 'Enviar uma petição', 'Access Requests': 'Solicitações de acesso',
    'Applications Pending Review': 'Petições aguardando análise', 'Training summary': 'Resumo do treinamento',
    'Help Desk: full-time servant request': 'Suporte: solicitação de servo de tempo integral',
    'Help Desk: locked account': 'Suporte: conta bloqueada', 'Help Desk: confirmation code': 'Suporte: código de confirmação',
    'Create account and request access': 'Criar conta e solicitar acesso',
    'Create Account': 'Criar conta', 'Log In': 'Entrar', 'Request More Access': 'Solicitar mais acesso',
    'My Applications': 'Minhas Petições', 'Access Requests (Congregation)': 'Solicitações de acesso (congregação)', 'Congregation': 'Congregação', 'Review Applications': 'Revisar petições',
    'Review Applications (Congregation)': 'Revisar Petições (congregação)',
    'Review Applications (Circuit overseer)': 'Revisar Petições (superintendente de circuito)',
    'Bethel Help Desk': 'Betel - Suporte Técnico', 'Telephone': 'Telefone', 'Computer': 'Terminal de Atendimento', 'Notice Board': 'Quadro de Avisos', 'Information': 'Informações',
    'Create account and request access': 'Criar conta e solicitar acesso', 'Secretary approves access': 'O secretário aprova o acesso',
    'Submit an application': 'Enviar uma petição', 'Congregation review': 'Revisão da congregação',
    'Circuit overseer approval': 'Aprovação do superintendente de circuito', 'Summary': 'Resumo',
    'Submitted (pending review)': 'Enviada (aguardando análise)', 'Waiting for circuit overseer': 'Aguardando o superintendente de circuito',
    'Active (approved)': 'Ativa (aprovada)', 'Caleb (Publisher)': 'Pedrinho (publicador)', 'Secretary (Elder)': 'Secretário (ancião)',
    'Circuit overseer': 'Superintendente de circuito', 'Help Desk': 'Suporte', 'Code ': 'Código ',
    'Confirmation code': 'Código de confirmação', 'JW Hub access': 'Acesso ao JW Hub',
    'JW Hub access (linked to a person record)': 'Acesso ao JW Hub (vinculado a um cadastro de pessoa)',
    'Application': 'Petição', 'Applications': 'Petições', 'Submitted application': 'Petição enviada', 'Approval': 'Aprovação',
    'Application approval': 'Aprovação da petição',
    'Use a personal email address. Addresses ending in @jwpub.org or @bethel.jw.org are not allowed.': 'Use um endereço de e-mail pessoal. Não são permitidos endereços terminados em @jwpub.org ou @bethel.jw.org.',
    'Your password needs 12 to 256 characters. A long passphrase is a good idea.': 'A senha precisa ter de 12 a 256 caracteres. Uma frase-senha longa é uma boa opção.',
    'Did the confirmation code not arrive? It can take several minutes. Check the spam or junk folder too.': 'O código de confirmação não chegou? Isso pode levar alguns minutos. Verifique também a pasta de spam ou lixo eletrônico.',
    'After 3 failed logins, the account is locked for up to 30 minutes. More attempts extend the lock.': 'Após 3 tentativas de entrada malsucedidas, a conta fica bloqueada por até 30 minutos. Novas tentativas prolongam o bloqueio.',
    'Congregation features such as My Applications appear only after the secretary links your account to a person record.': 'Recursos da congregação, como Minhas Petições, só aparecem depois que o secretário vincula sua conta ao cadastro de uma pessoa.',
    'CO-152 can only be submitted for a confirmed event.': 'O formulário CO-152 só pode ser enviado para um evento confirmado.',
    'A-8 and G-8 need the secretary\'s approval first, then the circuit overseer\'s approval.': 'As petições A-8 e G-8 precisam primeiro da aprovação do secretário e depois da aprovação do superintendente de circuito.',
    'Once you submit an application, you cannot change it. Contact the Congregation Service Committee.': 'Depois de enviar uma petição, não é possível alterá-la. Entre em contato com a Comissão de Serviço da Congregação.',
    'Create your account': 'Crie sua conta',
    'Caleb still doesn\'t have a jw.org account. Walk to Create Account to set one up for him first.': 'Pedrinho ainda não tem uma conta jw.org. Vá até Criar conta para criar uma para ele primeiro.',
    'Use a personal email address (like caleb@example.com) or a mobile phone number. Organizational emails (@jwpub.org, @bethel.jw.org) are not allowed. Copy the 6-digit code from the simulated message and paste it into the field.': 'Use um e-mail pessoal (como pedrinho@example.com) ou um número de celular. E-mails organizacionais (@jwpub.org, @bethel.jw.org) não são permitidos. Copie o código de 6 dígitos da mensagem simulada e cole no campo.',
    'A personal email or verified phone confirms the account. Organizational addresses are not used for personal accounts.': 'Um e-mail pessoal ou telefone verificado confirma a conta. Endereços organizacionais não são usados em contas pessoais.',
    'Create account': 'Criar conta',
    'Caleb doesn\'t have a jw.org account yet, so let\'s create one! How would you like to confirm his account?': 'Pedrinho ainda não tem uma conta jw.org, então vamos criar uma! Como você quer confirmar a conta dele?',
    'Personal email address': 'Endereço de e-mail pessoal', 'Mobile phone number': 'Número de celular',
    'pilot, where offered': 'disponível em algumas regiões', 'First name': 'Nome', 'Last name': 'Sobrenome',
    'Great! Now enter Caleb\'s name so his profile matches his person record.': 'Ótimo! Agora digite o nome de Pedrinho para que o perfil corresponda ao cadastro dele.',
    'Please enter both first name and last name.': 'Digite o nome e o sobrenome.',
    'Pick a username and a strong password (at least 12 characters).': 'Escolha um nome de usuário e uma senha forte (com pelo menos 12 caracteres).',
    'Username': 'Nome de usuário', 'Password': 'Senha', 'Confirm password': 'Confirmar senha',
    'Tip: A memorable passphrase works well and meets the length requirement.': 'Dica: uma frase-senha fácil de lembrar atende ao requisito de tamanho.',
    'Between 12 and 256 characters': 'De 12 a 256 caracteres', 'Not a commonly used password': 'Não pode ser uma senha muito comum',
    'Choose a username for Caleb.': 'Escolha um nome de usuário para Pedrinho.',
    'The password must be between 12 and 256 characters.': 'A senha precisa ter de 12 a 256 caracteres.',
    'That password is too common. Choose a different one.': 'Essa senha é muito comum. Escolha outra.',
    'The passwords do not match.': 'As senhas não coincidem.',
    'Code copied! Paste it into the confirmation field.': 'Código copiado! Cole-o no campo de confirmação.',
    'Select the code and copy it (Ctrl+C).': 'Selecione o código e copie-o (Ctrl+C).',
    'Simulated SMS (training)': 'SMS simulado (treinamento)', 'From: jw.org': 'De: jw.org',
    'Your jw.org confirmation code is:': 'Seu código de confirmação jw.org é:',
    'Simulated email (training)': 'E-mail simulado (treinamento)', 'From: no-reply@jw.org': 'De: no-reply@jw.org',
    'No real email will be sent. Use the simulated email below and copy its code.': 'Nenhum e-mail real será enviado. Use o e-mail simulado abaixo e copie o código exibido nele.',
    'Subject: Your jw.org confirmation code': 'Assunto: Seu código de confirmação jw.org',
    'Use this code to confirm your email address:': 'Use este código para confirmar seu endereço de e-mail:',
    'Copy code': 'Copiar código', '6 digits': '6 dígitos', 'I did not get a code': 'Não recebi o código',
    'Head to the Telephone to call the Help Desk about the missing code.': 'Vá até o Telefone para ligar para o Suporte sobre o código que não chegou.',
    'Are you sure you need to call the Help Desk? Try checking the Information desk first.': 'Tem certeza que precisa ligar pro Help Desk? Tente ver o balcão de informações primeiro.',
    'Choose an answer.': 'Escolha uma resposta.', 'Why this matters': 'Por que isso é importante',
    'Log in': 'Entrar',
    'Now that Caleb has an account, walk to Log In and sign in with his new username and password.': 'Agora que Pedrinho tem uma conta, vá até Entrar e acesse usando o novo nome de usuário e a senha dele.',
    'Enter the username and password you just created. Watch out: 3 failed attempts lock the account for up to 30 minutes.': 'Digite o nome de usuário e a senha que acabou de criar. Atenção: 3 tentativas malsucedidas bloqueiam a conta por até 30 minutos.',
    'Signing in verifies the account credentials. Too many failed attempts lock the account to protect it.': 'A entrada confirma as credenciais da conta. Muitas tentativas malsucedidas bloqueiam a conta para protegê-la.',
    'Sign in using the username and password you set up for Caleb.': 'Entre usando o nome de usuário e a senha que definiu para Pedrinho.',
    'The account is locked. Use the Telephone to call the Help Desk.': 'A conta está bloqueada. Use o Telefone para ligar para o Suporte.',
    'Too many failed attempts. The account is now locked.': 'Muitas tentativas malsucedidas. A conta está bloqueada.',
    'Request More Access on JW Hub': 'Solicitar mais acesso no JW Hub',
    'Walk to Request More Access so Caleb can ask for JW Hub access.': 'Vá até Solicitar mais acesso para que Pedrinho peça acesso ao JW Hub.',
    'A new account starts without congregation access. Requesting access lets the right team link his profile.': 'Uma conta nova não tem acesso à congregação. A solicitação permite que a equipe responsável vincule o perfil dele.',
    'Which situation describes Caleb?': 'Qual situação se aplica a Pedrinho?',
    'Users with a congregation assignment': 'Usuários designados a uma congregação',
    'I\'m in full-time service but not assigned to a congregation': 'Sirvo por tempo integral, mas não estou designado a uma congregação',
    'Please select one of the options.': 'Selecione uma das opções.',
    'Access Requests': 'Solicitações de acesso',
    'As the Secretary, walk to Access Requests and link Caleb\'s account to his person record.': 'Como secretário, vá até Solicitações de acesso e vincule a conta de Pedrinho ao cadastro dele.',
    'Confirm Caleb has a reason to use JW Hub, then link to his matching record instead of creating a duplicate.': 'Confirme que Pedrinho tem um motivo para usar o JW Hub e vincule ao cadastro correspondente, em vez de criar uma duplicata.',
    'Linking connects the jw.org login to the congregation person record and unlocks the right features.': 'Vincular conecta o acesso jw.org ao cadastro da pessoa na congregação e libera os recursos apropriados.',
    'Approve & link': 'Aprovar e vincular', 'Review Caleb\'s pending request below:': 'Analise abaixo a petição pendente de Pedrinho:',
    'Request: Users with a congregation assignment': 'Solicitação: usuário designado a uma congregação', 'Status: Pending': 'Status: pendente',
    'Confirmed: this person has a reason to use JW Hub': 'Confirmado: esta pessoa tem um motivo para usar o JW Hub',
    'Select the matching person record to link (or create a new one only if none exists):': 'Selecione o cadastro correspondente para vincular (ou crie um novo somente se nenhum existir):',
    'Create a new person record': 'Criar novo cadastro de pessoa',
    'Please confirm that Caleb has a reason to use JW Hub first.': 'Confirme primeiro que Pedrinho tem um motivo para usar o JW Hub.',
    'There is already a record for ': 'Já existe um cadastro para ',
    ' Select it to avoid creating a duplicate.': ' Selecione-o para evitar uma duplicata.',
    'No existing record matches this name — choose "Create a new person record".': 'Nenhum cadastro corresponde a este nome — escolha "Criar novo cadastro de pessoa".',
    'All set! Caleb\'s account is linked and his JW Hub access is active.': 'Pronto! A conta de Pedrinho está vinculada e o acesso ao JW Hub está ativo.',
    'Help Desk: full-time servant request': 'Suporte: solicitação de servo de tempo integral',
    'Go to the Telephone to call the Help Desk and process the full-time servant request.': 'Vá até o Telefone para ligar para o Suporte e processar a solicitação do servo de tempo integral.',
    'Requests from full-time servants without a congregation assignment go to the Help Desk, not the congregation.': 'Solicitações de servos de tempo integral sem designação de congregação são tratadas pelo Suporte, não pela congregação.',
    'The JW.ORG Help Desk processes accounts without a congregation assignment in the User Accounts tool.': 'O Suporte do JW.ORG processa contas sem designação de congregação na ferramenta Contas de usuário.',
    'A full-time servant with no congregation assignment requests access. Who processes the request?': 'Um servo de tempo integral sem designação de congregação solicita acesso. Quem processa a solicitação?',
    'The congregation secretary, in Access Requests': 'O secretário da congregação, em Solicitações de acesso',
    'The congregation does not process requests from people without a congregation assignment.': 'A congregação não processa solicitações de pessoas sem designação de congregação.',
    'The JW.ORG Help Desk, in the User Accounts tool': 'O Suporte do JW.ORG, na ferramenta Contas de usuário',
    'The circuit overseer': 'O superintendente de circuito',
    'The Help Desk handles this case, not the circuit overseer.': 'O Suporte cuida deste caso, não o superintendente de circuito.',
    'Spot on! The Help Desk links the account in the User Accounts tool so access is granted.': 'Isso mesmo! O Suporte vincula a conta na ferramenta Contas de usuário para liberar o acesso.',
    'Submit an application': 'Enviar uma petição',
    'Walk to My Applications and submit Caleb\'s application to serve at Bethel.': 'Vá até Minhas Petições e envie a petição do Pedrinho para servir em Betel.',
    'Pick an eligible application to serve at Bethel. No extra details are needed.': 'Escolha uma petição disponível para servir em Betel. Não é preciso acrescentar detalhes.',
    'My Applications lists eligible forms. Once submitted, answers can\'t be edited directly — any changes require the Congregation Service Committee.': 'Minhas petições lista os formulários disponíveis. Depois de enviadas, elas não podem ser editadas diretamente — alterações exigem contato com a Comissão de Serviço da Congregação.',
    'Submit application': 'Enviar petição',
    'Select the application Caleb wants to submit to serve at Bethel (such as A-19 or A-8):': 'Selecione a petição que Pedrinho quer enviar para servir em Betel (como A-19 ou A-8):',
    'Please choose an application first.': 'Escolha uma petição primeiro.',
    'This form requires selecting a confirmed event:': 'Este formulário exige a seleção de um evento confirmado:',
    'Good news: this application does not require choosing an event.': 'Boa notícia: esta petição não exige escolher um evento.',
    'Choose an event to continue.': 'Escolha um evento para continuar.',
    'That event isn\'t confirmed yet, so the application stays locked. Pick a confirmed event.': 'Esse evento ainda não foi confirmado, então a petição permanece bloqueada. Escolha um evento confirmado.',
    'Applications Pending Review': 'Petições aguardando análise',
    'Walk to Review Applications at the Congregation Office and review Caleb\'s submitted application.': 'Vá até Revisar Petições no card Congregação e revise a petição enviada por Pedrinho.',
    'Everything looks complete here — choose Approve (only return an application if there is a mistake to fix).': 'Está tudo completo — escolha Aprovar (devolva a petição somente se houver um erro a corrigir).',
    'Complete applications can be approved; if something needs fixing, return it to the applicant since submitted forms aren\'t deleted.': 'Petições completas podem ser aprovadas; se algo precisar ser corrigido, devolva-a ao peticionário, pois formulários enviados não são apagados.',
    'Complete review': 'Concluir análise',
    'Check the application details and choose your review decision:': 'Confira os detalhes da petição e escolha uma decisão:',
    'Approve': 'Aprovar', 'Return to applicant (a mistake must be corrected)': 'Devolver ao peticionário (é preciso corrigir um erro)',
    'Disapprove': 'Rejeitar', 'Choose a decision before continuing.': 'Escolha uma decisão antes de continuar.',
    'The application was returned to Caleb so he can correct it and submit it again.': 'A petição foi devolvida ao Pedrinho para que ele corrija o que for necessário e envie novamente.',
    'The application was disapproved. This review process ends here.': 'A petição foi rejeitada. O processo de análise termina aqui.',
    'Application disapproved': 'Petição rejeitada',
    'The chapter is complete. Would you like to start over?': 'O capítulo foi concluído. Quer começar de novo?',
    'Yes, start over': 'Sim, começar de novo', 'No, view summary': 'Não, ver resumo',
    'Returned to applicant': 'Devolvida ao peticionário', 'Disapproved': 'Rejeitada',
    'The application has no mistakes, so Approve is the right choice here.': 'A petição não tem erros, então Aprovar é a opção correta.',
    'Secretary review done! Because ': 'Análise do secretário concluída! Como ',
    ' also needs the circuit overseer, it moves to their queue next.': ' também precisa da aprovação do superintendente de circuito, ela será enviada para a fila dele.',
    'Approved! The status is now Active and visible in Congregation Persons.': 'Aprovada! Agora o status é Ativa e ela aparece em Pessoas da congregação.',
    'Circuit overseer approval': 'Aprovação do superintendente de circuito',
    'Walk to Review Applications (Circuit overseer) and give the final approval.': 'Vá até Revisar Petições (superintendente de circuito) e dê a aprovação final.',
    'A-8 and G-8 need the circuit overseer\'s approval after the secretary approves.': 'A-8 e G-8 precisam da aprovação do superintendente de circuito depois da aprovação do secretário.',
    'Final approval completes the workflow so the approved application appears in Congregation Persons.': 'A aprovação final conclui o processo e faz a petição aprovada aparecer em Pessoas da congregação.',
    'Give final approval': 'Dar aprovação final',
    'The secretary already approved this application. Ready for your final decision:': 'O secretário já aprovou esta petição. Agora falta sua decisão final:',
    'Secretary status: Approved': 'Status do secretário: aprovado', 'Choose your decision first.': 'Escolha sua decisão primeiro.',
    'The application is complete, so choose Approve to finish.': 'A petição está completa, então escolha Aprovar para terminar.',
    'Final approval granted! Caleb\'s application is now Active.': 'Aprovação final concedida! A petição do Pedrinho agora está Ativa.',
    'Help Desk: locked account': 'Suporte: conta bloqueada',
    'Go to the Telephone to call the Help Desk and help with the locked account.': 'Vá até o Telefone para ligar para o Suporte e ajudar com a conta bloqueada.',
    'Locks last up to 30 minutes, and extra login attempts reset/extend the wait.': 'O bloqueio dura até 30 minutos, e novas tentativas reiniciam ou prolongam a espera.',
    'The account is locked after 3 failed login attempts. What should you tell the user?': 'A conta foi bloqueada após 3 tentativas malsucedidas. O que você deve dizer ao usuário?',
    'Reset the password right away': 'Redefina a senha imediatamente',
    'The account is locked, not forgotten. Wait for the lock to end first.': 'A conta está bloqueada, não foi esquecida. Espere o bloqueio terminar.',
    'Wait up to 30 minutes and avoid more attempts, since extra attempts extend the lock. Check the lock icon on the Change User page': 'Aguarde até 30 minutos e não tente de novo, pois novas tentativas prolongam o bloqueio. Confira o ícone de cadeado na página Alterar usuário.',
    'Create a new account for the user': 'Crie uma nova conta para o usuário',
    'A new account is not needed. The existing account is only temporarily locked.': 'Não é preciso criar outra conta. A conta atual está apenas bloqueada temporariamente.',
    'Right! The lock lasts up to 30 minutes — pause new attempts and try again once it clears.': 'Correto! O bloqueio dura até 30 minutos — não tente novamente e aguarde até ele terminar.',
    'Help Desk: confirmation code': 'Suporte: código de confirmação',
    'Go to the Telephone to call the Help Desk about the missing confirmation code.': 'Vá até o Telefone para ligar para o Suporte sobre o código de confirmação que não chegou.',
    'Verify the email address and check spam/junk folders first.': 'Verifique o endereço de e-mail e as pastas de spam ou lixo eletrônico primeiro.',
    'The user did not receive the 6-digit confirmation code. What do you check first?': 'O usuário não recebeu o código de confirmação de 6 dígitos. O que você verifica primeiro?',
    'Ask the user to create a new account': 'Peça ao usuário para criar outra conta',
    'A new account is not the first step. Check the address and the spam folder first.': 'Criar outra conta não é o primeiro passo. Confira primeiro o endereço e a pasta de spam.',
    'Confirm the email address matches the profile, then check the spam or junk folder': 'Confirme se o e-mail corresponde ao perfil e depois verifique a pasta de spam ou lixo eletrônico',
    'Reset the password': 'Redefina a senha',
    'The confirmation code is what verifies the email address, so check that first.': 'O código de confirmação verifica o endereço de e-mail, então confira isso primeiro.',
    'Exactly! Check the email address and spam folder first, wait 24–48 hours if a mailbox was full, then resend.': 'Exatamente! Confira o endereço e a pasta de spam. Se a caixa estava cheia, aguarde de 24 a 48 horas e reenvie o código.',
    'Training summary': 'Resumo do treinamento', 'Play again': 'Jogar novamente',
    'Walk to the Notice Board to review Caleb\'s progress and key takeaways.': 'Vá até o Quadro de avisos para revisar o progresso de Pedrinho e os pontos principais.',
    'Open the Notice Board to view the recap and wrap up.': 'Abra o Quadro de avisos para ver o resumo e terminar.',
    'Finish training': 'Terminar treinamento', 'Finish': 'Concluir', 'Training complete': 'Treinamento concluído',
    'Complete': 'Concluído', 'Playing now': 'Em uso', 'Needed for the next step': 'Necessário na próxima etapa',
    'Waiting on the map': 'Aguardando no mapa', 'Not on the map yet': 'Ainda não está no mapa',
    'none yet': 'nenhuma', 'Medals': 'Medalhas', 'Why this matters': 'Por que isso é importante',
    'Kingdom Hall Garden': 'Jardim do Salão do Reino', 'Phone': 'Telefone',
    'My Account': 'Minha Conta', 'Home Page': 'Home Page', 'Traveler’s Nook': 'Cantinho do Viajante',
    'Home Page\nPark': 'Parque\nHome Page',
    'Home Page Yard': 'Quintal da Home Page', 'Elders’ Square': 'Praça dos Anciãos', 'CO’s corner': 'Cantinho do Viajante',
    'Information': 'Informações', '30 minutes later…': '30 minutos depois…',
    'On the phone…': 'No telefone…', 'Waiting for access…': 'Aguardando acesso…',
    'Waiting for approval…': 'Aguardando aprovação…', 'Sent to the circuit overseer': 'Enviado ao superintendente de circuito',
    'Application approved!': 'Petição aprovada!',
    'The lock has ended. Log in again.': 'O bloqueio terminou. Entre novamente.',
    'Waiting for the lock to end': 'Aguardando o fim do bloqueio', 'JW Hub Village': 'Vila do JW Hub',
    'Training complete! Tap the Notice Board to see the full summary.': 'Treinamento concluído! Toque no Quadro de avisos para ver o resumo completo.',
    'Use the joystick to move, tap a building to walk there, then click the yellow interaction prompt when it appears.': 'Use o joystick para se mover, toque em um prédio para ir até ele e clique no ponto amarelo que aparecer para interagir.',
    'Reset all training progress?': 'Redefinir todo o progresso do treinamento?',
    'Select a language to start the game. / Selecione um idioma para iniciar o jogo.': 'Selecione um idioma para iniciar o jogo.'
    , 'Create account and request access': 'Criar conta e solicitar acesso',
    'Secretary approves access': 'O secretário aprova o acesso',
    'Submit an application': 'Enviar uma petição', 'Congregation review': 'Análise da congregação',
    'Circuit overseer approval': 'Aprovação do superintendente de circuito', 'Summary': 'Resumo',
    'Create your account': 'Crie sua conta', 'Request More Access on JW Hub': 'Solicitar mais acesso no JW Hub',
    'Help Desk: full-time servant request': 'Suporte: solicitação de servo de tempo integral',
    'Help Desk: locked account': 'Suporte: conta bloqueada', 'Help Desk: confirmation code': 'Suporte: código de confirmação',
    'Chapter complete!': 'Capítulo concluído!', 'Continue': 'Continuar', 'No mistakes. Well done!': 'Nenhum erro. Muito bem!',
    'Your score': 'Sua pontuação', 'Key rules': 'Regras principais', 'Account': 'Conta', 'Access': 'Acesso',
    'Nice work guiding Caleb through the process! Here is where things stand:': 'Muito bem por guiar Pedrinho pelo processo! Veja como está a situação:',
    'not created': 'não criada', 'not submitted': 'não enviada', 'created': 'criada',
    'granted by the Help Desk': 'concedido pelo Suporte', 'approved and linked by the secretary': 'aprovado e vinculado pelo secretário',
    'not granted yet': 'ainda não concedido', 'level': 'nível', 'none': 'nenhuma', 'Items': 'Itens',
    'Account: use a personal email (not @jwpub.org or @bethel.jw.org).': 'Conta: use um e-mail pessoal (não @jwpub.org ou @bethel.jw.org).',
    'Congregation features need access approved and linked by the secretary.': 'Os recursos da congregação exigem acesso aprovado e vinculado pelo secretário.',
    'A submitted application cannot be changed or deleted: approve it, return it for correction, or disapprove it.': 'Uma petição enviada não pode ser alterada ou apagada: aprove-a, devolva-a para correção ou rejeite-a.',
    'CO-152 needs a confirmed event. A-8 and G-8 also need the circuit overseer.': 'CO-152 exige um evento confirmado. A-8 e G-8 também precisam da aprovação do superintendente de circuito.',
    'Information Point': 'Ponto de informações', 'How to play': 'Como jogar',
    'Walk with the arrow keys or WASD, or drag the on-screen joystick. Tap an open path to walk there. Tap a place to walk to it, then click the yellow interaction prompt when it appears.': 'Caminhe com as setas ou WASD, ou arraste o joystick na tela. Toque em um caminho livre para ir até lá. Toque em um lugar para caminhar até ele e clique no ponto amarelo que aparecer para interagir.',
    'Each little house represents an operation you will need to perform on the JW Hub website.': 'Cada casinha representa uma operação que você precisará realizar no site JW Hub.',
    'Switch characters with the buttons below the map, or use keys 1–4. On a phone, drag the map to move.': 'Troque de personagem pelos botões abaixo do mapa ou use as teclas 1–4. No celular, arraste o mapa para se mover.',
    'NEW MISSION!': 'NOVA MISSÃO!',
    'Account created!': 'Conta criada!', 'You\'re signed in!': 'Você entrou!',
    'Request sent to the secretary!': 'Pedido enviado ao secretário!', 'Request goes to the Help Desk!': 'O pedido vai para o Suporte!',
    'Access approved!': 'Acesso liberado!', 'Application submitted!': 'Petição enviada!',
    'Now to the circuit overseer!': 'Agora vai ao superintendente!', 'Returned for correction.': 'Devolvida para correção.',
    'Application disapproved.': 'Petição rejeitada.',
    'Right! Wait for the lock to end.': 'Certo! Aguarde o bloqueio terminar.', 'Right! Check the spam folder.': 'Certo! Verifique o spam.',
    'Create your account!': 'Crie sua conta!', 'Sign in at the gate!': 'Entre pelo portão!',
    'Request access!': 'Peça acesso!', 'Approve the access!': 'Aprove o acesso!',
    'Call the Help Desk!': 'Ligue para o Suporte!', 'Go to the computer!': 'Vá até o computador!',
    'Submit your application!': 'Envie sua petição!', 'Review the application!': 'Analise a petição!',
    'Give final approval!': 'Dê a aprovação final!', 'Check the Notice Board!': 'Veja o Quadro de Avisos!',
    'Switch back to Caleb!': 'Volte para o Pedrinho!', 'Switch to the Secretary!': 'Troque para o Secretário!',
    'Switch to the Circuit overseer!': 'Troque para o Superintendente!', 'Switch to Help Desk!': 'Troque para o Suporte!',
    'My Profile': 'Meu Perfil', 'Skills': 'Habilidades', 'Contact information': 'Dados de contato',
    'Email': 'E-mail', 'Phone': 'Telefone', 'Address': 'Endereço',
    'Choose how you would like to donate.': 'Escolha como você gostaria de doar.',
    'One-time donation': 'Donativo único', 'Recurring donation': 'Donativo recorrente',
    'requires a jw.org account': 'requer uma conta jw.org', 'Donation amount ($)': 'Valor do donativo ($)',
    'Enter an amount greater than 1.': 'Digite um valor maior que 1.',
    'Create an account to set up recurring donations. One-time donations are always available.': 'Crie uma conta para configurar donativos recorrentes. Donativos únicos estão sempre disponíveis.',
    'Thank you! Your recurring donation is set up. This is a training demonstration: nothing is charged.': 'Obrigado! Seu donativo recorrente foi configurado. Esta é uma demonstração de treinamento: nada é cobrado.',
    'Thank you for your donation! This is a training demonstration: nothing is charged.': 'Obrigado pelo seu donativo! Esta é uma demonstração de treinamento: nada é cobrado.',
    'Restricted area - access through the main gate.': 'Área restrita - acesso pelo portão principal.',
    'Leave through the gate to access that area.': 'Para acessar aquela área, você precisa sair pelo portão.',
    'Current task · ': 'Tarefa atual · ', 'Training complete. Visit the Notice Board to review your progress.': 'Treinamento concluído. Visite o Quadro de avisos para revisar seu progresso.',
    'Welcome to JW Hub Applications Training': 'Bem-vindo ao Treinamento de petições do JW Hub',
    'Start Mission': 'Iniciar missão',
    'Caleb wants to submit an application to serve at Bethel. Your mission is to guide him through this process.': 'Pedrinho quer enviar uma petição para servir em Betel. Sua missão é guiá-lo por esse processo.',
    'After creating the account, Caleb can request JW Hub access and submit a petition, such as A-19 or A-8.': 'Depois de criar a conta, Pedrinho poderá solicitar acesso ao JW Hub e enviar uma petição, como A-19 ou A-8.',
    'Mistakes in this chapter: ': 'Erros neste capítulo: ', '. Replay to earn up to 3 stars.': '. Jogue novamente para ganhar até 3 estrelas.',
    'There is no road to that place from here.': 'Não há caminho até esse lugar a partir daqui.',
    'Account: ': 'Conta: ', 'Access: ': 'Acesso: ', 'Application: ': 'Petição: ',
    'Your score': 'Sua pontuação', 'Finish Mission': 'Concluir missão',
    'Expand Your Service': 'Ampliar seu serviço', 'Events': 'Eventos', 'Rooming': 'Hospedagem',
    '2026 International Conventions': 'Congressos internacionais de 2026', 'Example event': 'Evento de exemplo',
    'Confirmed': 'Confirmado', 'Pending': 'Pendente',
    'Application to Expand Your Theocratic Service': 'Petição para fazer mais no serviço de Jeová',
    'Application for Volunteer Program': 'Petição para o Serviço Voluntário',
    'Application to Attend the School for Kingdom Evangelizers': 'Petição para cursar a Escola para Evangelizadores do Reino',
    'Application to Become a Member of the Worldwide Order of Special Full-Time Servants of Jehovah\'s Witnesses': 'Petição para se tornar membro da Ordem Mundial dos Servos Especiais de Tempo Integral das Testemunhas de Jeová',
    'Application to Attend an International Convention': 'Petição para assistir a um congresso internacional',
    'Special Rooming Needs Request': 'Pedido de Hospedagem Especial',
    'Private Accommodations Offer': 'Oferta de Hospedagem Particular',
    'Create account and request access': 'Criar conta e solicitar acesso',
    'Secretary approves access': 'O secretário aprova o acesso',
    'Submit an application': 'Enviar uma petição',
    'Congregation review': 'Revisão da congregação',
    'Circuit overseer approval': 'Aprovação do superintendente de circuito',
    'Summary': 'Resumo',
    'Walk to Request More Access so Caleb can ask for JW Hub access.': 'Vá até Solicitar mais acesso para que Pedrinho peça acesso ao JW Hub.',
    'Select the option that fits Caleb\'s situation (congregation assignment vs. full-time service without one).': 'Selecione a opção que corresponde à situação de Pedrinho (designado a uma congregação ou servo de tempo integral sem designação).',
    'Walk to Access Requests and link Caleb\'s account to his person record.': 'Vá até Solicitações de acesso e vincule a conta de Pedrinho ao cadastro dele.',
    'Confirm Caleb has a reason to use JW Hub, then link to his matching record instead of creating a duplicate.': 'Confirme que Pedrinho tem um motivo para usar o JW Hub e vincule ao cadastro correspondente, em vez de criar uma duplicata.',
    'Walk to My Applications and submit Caleb\'s application to serve at Bethel.': 'Vá até Minhas petições e envie a petição de Pedrinho para servir em Betel.',
    'Everything looks complete here — choose Approve (only return an application if there is a mistake to fix).': 'Está tudo completo — escolha Aprovar (devolva a petição somente se houver um erro a corrigir).',
    'Walk to Review Applications at the Congregation Office and review Caleb\'s submitted application.': 'Vá até Analisar petições no Escritório da Congregação e analise a petição enviada por Pedrinho.',
    'Walk to Review Applications (Circuit overseer) and give the final approval.': 'Vá até Analisar petições (superintendente de circuito) e dê a aprovação final.',
    'Go to the Telephone to call the Help Desk and process the full-time servant request.': 'Vá até o Telefone para ligar para o Suporte e processar a petição do servo de tempo integral.',
    'Go to the Telephone to call the Help Desk and help with the locked account.': 'Vá até o Telefone para ligar para o Suporte e ajudar com a conta bloqueada.',
    'Go to the Telephone to call the Help Desk about the missing confirmation code.': 'Vá até o Telefone para ligar para o Suporte sobre o código de confirmação que não chegou.',
    'Walk to the Notice Board to review Caleb\'s progress and key takeaways.': 'Vá até o Quadro de avisos para revisar o progresso de Pedrinho e os pontos principais.',
    'Use the option that fits the situation.': 'Use a opção que corresponde à situação.',
    'A new account starts without congregation access. Requesting access lets the right team link his profile.': 'Uma conta nova não tem acesso à congregação. A solicitação permite que a equipe responsável vincule o perfil dele.',
    'Once submitted, answers can\'t be edited directly — any changes require the Congregation Service Committee.': 'Depois de enviada, a petição não pode ser editada diretamente — alterações exigem contato com a Comissão de Serviço da Congregação.',
    'Reset all training progress?': 'Redefinir todo o progresso do treinamento?',
    'Your score': 'Sua pontuação', 'Key rules': 'Regras principais',
    'Walk along the road to a building, then click the yellow interaction prompt.': 'Caminhe pela estrada até um prédio e clique no ponto amarelo que aparecer.',
    'There are no applications for you to approve right now.': 'Não há petições para aprovar no momento.',
    'There are no access requests to approve right now.': 'Não há solicitações de acesso para aprovar no momento.',
    "Choose how you want to confirm Caleb's account.": "Escolha como você quer confirmar a conta do Pedrinho.",
    "Enter a valid personal email address.": "Digite um endereço de e-mail pessoal válido.",
    "Organizational emails (@jwpub.org, @bethel.jw.org) are not allowed. Use a personal email address.": "E-mails organizacionais (@jwpub.org, @bethel.jw.org) não são permitidos. Use um endereço de e-mail pessoal.",
    "Enter a valid mobile phone number.": "Digite um número de celular válido.",
    "That code doesn't match. Check the message above and try again.": "Esse código não confere. Verifique a mensagem acima e tente novamente.",
    "Got it! Since there is no congregation assignment, the Help Desk handles this via the User Accounts tool. Head to the Telephone to call them.": "Entendido! Como não há designação de congregação, o Help Desk resolve isso pela ferramenta User Accounts. Vá até o Telefone para ligar para eles.",
    "Calling the Help Desk": "Ligando para o Suporte",
    "Make the call": "Fazer ligação",
    "You dial the Help Desk using the telephone. An agent answers from Bethel Help Desk.": "Você liga para o Suporte pelo telefone. Um atendente responde do Atendimento de Betel.",
    "The agent hands the case over to you — you're now playing as Help Desk.": "O atendente passa o caso para você — agora você está jogando como Help Desk.",
    "The agent hands the case over to you — you're now playing as Help Desk. Walk to the computer to handle the request.": "O atendente passa o caso para você — agora você está jogando como Help Desk. Caminhe até o computador para atender à solicitação.",
    'Walk to the Computer to process the request.': 'Caminhe até o computador para processar a solicitação.',
    "You finished every chapter! Open the Notice Board to review what you learned.": "Você concluiu todos os capítulos! Abra o Quadro de avisos para revisar o que aprendeu.",
    'There are no calls to answer right now.': 'Não há chamados para atender no momento.',
    'Submit request': 'Enviar solicitação',
    'Take the call': 'Fazer ligação',
    'Training complete! Open the Notice Board for the summary.': 'Treinamento concluído! Abra o Quadro de avisos para ver o resumo.',
    'Wrong place! Go to ': 'Lugar errado! Vá até ',
    'Perfect!': 'Perfeito!', 'There is no road to that place from here.': 'Não há caminho até esse lugar a partir daqui.',
    'The application was reset': 'A petição foi redefinida',
    'Request sent! The congregation secretary can now review it under Congregation Persons > Access Requests.': 'Solicitação enviada! Agora o secretário da congregação pode analisá-la em Pessoas da congregação > Solicitações de acesso.',
    'Role change': 'Troca de personagem',
    'Not quite. ': 'Não exatamente. ',
    'Username: ': 'Nome de usuário: ',
    'Items: ': 'Itens: ', 'Medals: ': 'Medalhas: ',
    "Caleb's email": 'e-mail do Pedrinho',
    "Caleb's phone": 'telefone do Pedrinho'
  };

  const translateBase = value => {
    if (language !== 'pt-BR' || typeof value !== 'string') return value;
    if (PT[value] !== undefined) return PT[value];
    // Preserve variable portions in common status and instruction messages.
    // Numbered options such as the character buttons: "1. Caleb (Publisher)".
    const numbered = value.match(/^(\d)\. (.*)$/);
    if (numbered) return `${numbered[1]}. ${translate(numbered[2])}`;
    let match = value.match(/^Chapter (\d+): (.*)$/);
    if (match) return `Capítulo ${match[1]}: ${translate(match[2])}`;
    match = value.match(/^Not quite\. (.*)$/);
    if (match) return `Não exatamente. ${translate(match[1])}`;
    match = value.match(/^There is already a record for (.*)\. Select it to avoid creating a duplicate\.$/);
    if (match) return `Já existe um cadastro para ${translate(match[1])}. Selecione-o para evitar uma duplicata.`;
    match = value.match(/^Secretary review done! Because (.+) also needs the circuit overseer, it moves to their queue next\.$/);
    if (match) return `Análise do secretário concluída! Como ${match[1]} também precisa da aprovação do superintendente de circuito, a petição seguirá para a fila dele.`;
    match = value.match(/^No task is assigned to (.*) right now\. Switch to (.*) to continue: (.*)$/);
    if (match) return `Não há uma tarefa para ${translate(match[1])} no momento. Troque para ${translate(match[2])} para continuar: ${translate(match[3])}`;
    match = value.match(/^Current task · (.*)$/);
    if (match) return `Tarefa atual · ${translate(match[1])}`;
    match = value.match(/^Username: (.*)$/);
    if (match) return `Nome de usuário: ${match[1]}`;
    match = value.match(/^Items: (.*)$/);
    if (match) return `Itens: ${match[1].split(', ').map(translate).join(', ')}`;
    match = value.match(/^Medals: (.*)$/);
    if (match) return `Medalhas: ${match[1].split(', ').map(translate).join(', ')}`;
    match = value.match(/^created \((.*)\)$/);
    if (match) return `criada (${match[1]})`;
    match = value.match(/^((?:A|G|CO)-\d+[a-z]?): (.*)$/);
    if (match) return `${match[1]}: ${translate(match[2])}`;
    match = value.match(/^((?:A|G|CO)-\d+[a-z]?) (.+) - (Submitted \(pending review\)|Waiting for circuit overseer|Active \(approved\)|Returned to applicant|Disapproved)$/);
    if (match) return `${match[1]} ${translate(match[2])} — ${translate(match[3])}`;
    match = value.match(/^((?:A|G|CO)-\d+[a-z]?) (Application .+)$/);
    if (match) return `${match[1]} ${translate(match[2])}`;
    match = value.match(/^((?:A|G|CO)-\d+[a-z]?) (.+)$/);
    if (match) return `${match[1]} ${translate(match[2])}`;
    match = value.match(/^(.*) \((Confirmed|Pending)\)$/);
    if (match) return `${translate(match[1])} (${translate(match[2])})`;
    match = value.match(/^(.+): tap to hear a tip$/);
    if (match) return `${match[1]}: toque para ouvir uma dica`;
    match = value.match(/^Code (.+)$/);
    if (match) return `Código ${match[1]}`;
    match = value.match(/^Next stop: (.*)$/);
    if (match) return `Próxima parada: ${translate(match[1])}`;
    match = value.match(/^(.*) Next: (.*)\.$/);
    if (match) return `${translate(match[1])} Próxima: ${translate(match[2])}.`;
    match = value.match(/^Switch to (.*) first, then head to: (.*)$/);
    if (match) return `Troque para ${translate(match[1])} e vá até: ${translate(match[2])}`;
    match = value.match(/^Select (.*) using the character buttons below, then continue to (.*)\.$/);
    if (match) return `Selecione ${translate(match[1])} pelos botões de personagem abaixo e depois vá até ${translate(match[2])}.`;
    match = value.match(/^Wrong place! Go to (.*)\.$/);
    if (match) return `Lugar errado! Vá até ${translate(match[1])}.`;
    match = value.match(/^You are now playing as (.*)\.$/);
    if (match) return `Agora você está jogando como ${translate(match[1])}.`;
    match = value.match(/^Not authorized! Only the (.*) can enter here\.$/);
    if (match) return `Acesso não autorizado! Somente ${translate(match[1])} pode entrar aqui.`;
    match = value.match(/^Username or password didn't match \(attempt (\d+) of 3\)\.$/);
    if (match) return `Nome de usuário ou senha incorretos (tentativa ${match[1]} de 3).`;
    match = value.match(/^Chapter (\d+): (.*)$/);
    if (match) return `Capítulo ${match[1]}: ${translate(match[2])}`;
    match = value.match(/^We sent a 6-digit code via SMS to (.*)\. Copy it below to finish:$/);
    if (match) return `Enviamos um código de 6 dígitos por SMS para ${match[1]}. Copie-o abaixo para terminar:`;
    match = value.match(/^We sent a 6-digit code to (.*)\. Copy it from the message below:$/);
    if (match) return `Enviamos um código de 6 dígitos para ${match[1]}. Copie-o da mensagem abaixo:`;
    match = value.match(/^To: (.*)$/);
    if (match) return `Para: ${match[1]}`;
    match = value.match(/^(\+\d+ XP)(?: (.*))?$/);
    if (match) return `${match[1]}${match[2] ? ` ${translate(match[2])}` : ''}`;
    match = value.match(/^Level up! You are now level (\d+)\.$/);
    if (match) return `Subiu de nível! Você agora está no nível ${match[1]}.`;
    match = value.match(/^New item: (.*)$/);
    if (match) return `Novo item: ${translate(match[1])}`;
    match = value.match(/^Medal earned: (.*)$/);
    if (match) return `Medalha conquistada: ${translate(match[1])}`;
    match = value.match(/^Chapter (\d+): (.*)$/);
    if (match) return `Capítulo ${match[1]}: ${translate(match[2])}`;
    match = value.match(/^Next: (.*)$/);
    if (match) return `Próxima: ${translate(match[1])}`;
    match = value.match(/^(.*) will wait right here\.$/);
    if (match) return `${translate(match[1])} vai esperar aqui.`;
    match = value.match(/^You are stepping in as (.*) where you left off\. Next, head over to (.*)\.$/);
    if (match) return `Você vai assumir como ${translate(match[1])} de onde parou. Em seguida, vá até ${translate(match[2])}.`;
    match = value.match(/^You are stepping in as (.*) outside (.*)\.$/);
    if (match) return `Você vai assumir como ${translate(match[1])} do lado de fora de ${translate(match[2])}.`;
    match = value.match(/^Lv (\d+) · (\d+) XP$/);
    if (match) return `Nv. ${match[1]} · ${match[2]} XP`;
    match = value.match(/^\[QUEST\] (.*)$/);
    if (match) return `[TAREFA] ${translate(match[1])}`;
    match = value.match(/^Complete (\d+)$/);
    if (match) return `Concluídas ${match[1]}`;
    match = value.match(/^Account: (.*)$/);
    if (match) return `Conta: ${translate(match[1])}`;
    match = value.match(/^Access: (.*)$/);
    if (match) return `Acesso: ${translate(match[1])}`;
    match = value.match(/^Application: (.*)$/);
    if (match) return `Petição: ${translate(match[1])}`;
    match = value.match(/^Status: (.*)$/);
    if (match) return `Status: ${translate(match[1])}`;
    match = value.match(/^Approval route: (.*)$/);
    if (match) return `Fluxo de aprovação: ${match[1].split(' then ').map(translate).join(' e ')}`;
    match = value.match(/^XP: (\d+) \(level (\d+)\)$/);
    if (match) return `XP: ${match[1]} (nível ${match[2]})`;
    match = value.match(/^Chapter (\d+): (★+☆*)$/);
    if (match) return `Capítulo ${match[1]}: ${match[2]}`;
    match = value.match(/^(\d+) of 3 stars$/);
    if (match) return `${match[1]} de 3 estrelas`;
    match = value.match(/^(\d+)\. (.*): (Playing now|Needed for the next step|Waiting on the map|Not on the map yet)$/);
    if (match) return `${match[1]}. ${translate(match[2])}: ${translate(match[3])}`;
    match = value.match(/^Mistakes in this chapter: (\d+)\. Replay to earn up to 3 stars\.$/);
    if (match) return `Erros neste capítulo: ${match[1]}. Jogue novamente para ganhar até 3 estrelas.`;
    match = value.match(/^XP (\d+) · Level (\d+) · Medals (\d+)\/(\d+)$/);
    if (match) return `XP ${match[1]} · Nível ${match[2]} · Medalhas ${match[3]}/${match[4]}`;
    match = value.match(/^Chapter (\d+): (.*)$/);
    if (match) return `Capítulo ${match[1]}: ${translate(match[2])}`;
    return value;
  };

  let character = 'pedrinho';
  const preserveCase = (match, replacement) => {
    if (match === match.toUpperCase()) return replacement.toUpperCase();
    if (match[0] === match[0].toUpperCase()) return replacement[0].toUpperCase() + replacement.slice(1);
    return replacement.toLowerCase();
  };
  const translate = value => {
    const result = translateBase(value);
    if (typeof result !== 'string' || character !== 'sofia') return result;
    let text = language === 'pt-BR'
      ? result
          .replace(/\bao Pedrinho\b/gi, match => (match[0] === match[0].toUpperCase() ? 'À Sofia' : 'à Sofia'))
          .replace(/\bdo Pedrinho\b/gi, match => (match[0] === match[0].toUpperCase() ? 'Da Sofia' : 'da Sofia'))
          .replace(/\bpelo Pedrinho\b/gi, match => (match[0] === match[0].toUpperCase() ? 'Pela Sofia' : 'pela Sofia'))
          .replace(/\bo Pedrinho\b/gi, match => (match[0] === match[0].toUpperCase() ? 'A Sofia' : 'a Sofia'))
          .replace(/\bPedrinho\b/gi, match => preserveCase(match, 'Sofia'))
          .replace(/\bCaleb\b/gi, match => preserveCase(match, 'Sofia'))
      : result
          .replace(/\bCaleb\b/gi, match => preserveCase(match, 'Sophia'))
          .replace(/\bPedrinho\b/gi, match => preserveCase(match, 'Sophia'));
    text = text
      .replace(/\bdele\b/gi, match => preserveCase(match, 'dela'))
      .replace(/\bele\b/gi, match => preserveCase(match, 'ela'))
      .replace(/\bhim\b/gi, match => preserveCase(match, 'her'))
      .replace(/\bhis\b/gi, match => preserveCase(match, 'her'))
      .replace(/\bhe\b/gi, match => preserveCase(match, 'she'));
    return text;
  };

  function translateStaticText() {
    const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    let node;
    while ((node = walker.nextNode())) {
      if (node.parentElement?.closest('#language-screen')) continue;
      if (node.__jwhubOriginalText === undefined) node.__jwhubOriginalText = node.nodeValue;
      const raw = node.__jwhubOriginalText;
      const trimmed = raw.trim();
      if (!trimmed) continue;
      const leading = raw.match(/^\s*/)[0];
      const trailing = raw.match(/\s*$/)[0];
      node.nodeValue = leading + translate(trimmed) + trailing;
    }
    document.querySelectorAll('[aria-label], [title]').forEach(el => {
      if (el.closest('#language-screen')) return;
      el.__jwhubOriginalAttrs ||= {};
      for (const attr of ['aria-label', 'title']) {
        if (el.hasAttribute(attr)) {
          if (el.__jwhubOriginalAttrs[attr] === undefined) el.__jwhubOriginalAttrs[attr] = el.getAttribute(attr);
          el.setAttribute(attr, translate(el.__jwhubOriginalAttrs[attr]));
        }
      }
    });
  }

  global.JWHubI18n = {
    setLanguage(value) { language = value; },
    setCharacter(value) { character = value === 'sofia' ? 'sofia' : 'pedrinho'; },
    translate,
    translateStaticText
  };
})(window);
