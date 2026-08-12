// ============================================================================
//  CONFIGURAÇÃO DAS FERRAMENTAS
// ============================================================================
//  Este é o único arquivo que você precisa editar para adicionar, remover ou
//  alterar as ferramentas do dashboard.
//
//  Cada ferramenta tem:
//    - name:     Nome exibido no card (obrigatório)
//    - url:      Link que abre ao clicar (obrigatório)
//    - category: Grupo em que aparece (ex.: "Desenvolvimento")
//    - desc:     Descrição curta opcional exibida no card
//    - icon:     Emoji opcional. Se omitido, usamos o favicon do site.
//
//  Para adicionar uma ferramenta, copie uma linha abaixo e altere os valores.
// ============================================================================

export const tools = [
  // --- Desenvolvimento -------------------------------------------------------
  {
    name: 'GitHub',
    url: 'https://github.com',
    category: 'Desenvolvimento',
    desc: 'Repositórios e código',
  },
  {
    name: 'GitLab',
    url: 'https://gitlab.com',
    category: 'Desenvolvimento',
    desc: 'Repositórios e CI/CD',
  },
  {
    name: 'Stack Overflow',
    url: 'https://stackoverflow.com',
    category: 'Desenvolvimento',
    desc: 'Perguntas e respostas',
  },

  // --- Design ----------------------------------------------------------------
  {
    name: 'Figma',
    url: 'https://figma.com',
    category: 'Design',
    desc: 'Design de interfaces',
  },
  {
    name: 'Canva',
    url: 'https://canva.com',
    category: 'Design',
    desc: 'Design gráfico rápido',
  },

  // --- Produtividade ---------------------------------------------------------
  {
    name: 'Google Drive',
    url: 'https://drive.google.com',
    category: 'Produtividade',
    desc: 'Arquivos na nuvem',
  },
  {
    name: 'Notion',
    url: 'https://notion.so',
    category: 'Produtividade',
    desc: 'Notas e documentos',
  },
  {
    name: 'Trello',
    url: 'https://trello.com',
    category: 'Produtividade',
    desc: 'Quadros de tarefas',
  },

  // --- Comunicação -----------------------------------------------------------
  {
    name: 'Slack',
    url: 'https://slack.com',
    category: 'Comunicação',
    desc: 'Mensagens da equipe',
  },
  {
    name: 'Gmail',
    url: 'https://mail.google.com',
    category: 'Comunicação',
    desc: 'E-mail',
  },

  // --- IA --------------------------------------------------------------------
  {
    name: 'Claude',
    url: 'https://claude.ai',
    category: 'IA',
    desc: 'Assistente de IA',
    icon: '🤖',
  },
  {
    name: 'ChatGPT',
    url: 'https://chat.openai.com',
    category: 'IA',
    desc: 'Assistente de IA',
    icon: '💬',
  },
]
