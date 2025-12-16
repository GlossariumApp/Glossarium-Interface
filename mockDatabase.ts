// mockDatabase.ts

// MOCK: Simula a tabela 'favoritos' 
export const favoritosDB: { [userId: string]: string[] } = {
    'user-id-456': ['guerras-punicas'], 
    'admin-id-123': ['renascenca-carolingia', 'iluminismo-portugues'],
};

// MOCK: Simula a tabela 'termos'
export const TERMOS_MOCK_ALL = [
    { 
        id: 'renascenca-carolingia', 
        titulo: 'Renascença Carolíngia', 
        definicao: 'Período cultural e intelectual no reinado de Carlos Magno.', 
        contexto: 'Ocorreu após um período de grande instabilidade na Europa, sendo um esforço deliberado de Carlos Magno para restaurar a cultura.',
        referencias: [
            'LE GOFF, Jacques. Para uma outra Idade Média. Lisboa: Edições 70, 1980.',
            'MCKITTERICK, Rosamond. The Carolingians and the Written Word. Cambridge: Cambridge University Press, 1989.',
        ],
        status: 'Verificado', 
        contextoId: '3' 
    },
    { 
        id: 'guerras-punicas', 
        titulo: 'Guerras Púnicas', 
        definicao: 'Série de conflitos entre Roma e Cartago (séc. III a.C.).', 
        contexto: 'O principal motivo dos conflitos era o controle da Sicília e a supremacia naval e comercial no Mar Mediterrâneo.',
        referencias: [
            'POLÍBIO. História. Livros I, III e VI.',
        ],
        status: 'Verificado', 
        contextoId: '2' 
    },
    { 
        id: 'iluminismo-portugues', 
        titulo: 'Iluminismo Português', 
        definicao: 'Movimento de reformas no Reino de Portugal no séc. XVIII.', 
        contexto: 'Ligado principalmente às reformas pombalinas após o terremoto de 1755.',
        referencias: [
             'SARAIVA, José Hermano. História Concisa de Portugal. Lisboa: Publicações Europa-América, 1999.',
        ],
        status: 'Pendente', 
        contextoId: '4' 
    },
    { 
        id: 'minuscila-carolingia', 
        titulo: 'Minúscula Carolíngia', 
        definicao: 'Tipo de escrita padronizada.', 
        contexto: 'Desenvolvida no Império Carolíngio para aumentar a uniformidade e legibilidade da escrita.',
        referencias: [], 
        status: 'Verificado', 
        contextoId: '3' 
    },
];

// MOCK: Simula a busca de um termo na tabela 'termos'
export const getTermoById = (id: string) => {
    // Busca no MOCK principal
    const termo = TERMOS_MOCK_ALL.find(t => t.id === id);
    if (termo) return termo;

    // Fallback (DEVE TER A MESMA ESTRUTURA/SHAPE do TERMOS_MOCK_ALL)
    switch (id) {
         case 'guerra-dos-cem-anos': // Exemplo de um termo de revisão que não está no mock principal
            return { 
                id: 'guerra-dos-cem-anos', 
                titulo: 'Guerra dos Cem Anos', 
                definicao: 'Conflito entre França e Inglaterra (1337-1453).', 
                contexto: 'Contexto de fallback para a guerra.', 
                referencias: [], 
                status: 'Pendente', 
                contextoId: '3' 
            };
        default: // Caso de 'Termo Não Encontrado'
            return { 
                id: 'nao-encontrado', 
                titulo: 'Termo Não Encontrado', 
                definicao: 'O termo buscado não foi localizado em nosso banco de dados.', 
                contexto: 'N/A', 
                referencias: [], 
                status: 'Erro', 
                contextoId: '1' 
            };
    }
};

// MOCK: Funções que interagem com o 'favoritosDB' 
export const isTermoFavoritado = (userId: string, termoId: string) => {
    return favoritosDB[userId]?.includes(termoId) || false;
};

export const toggleFavoritoDB = (userId: string, termoId: string) => {
    if (!favoritosDB[userId]) {
        favoritosDB[userId] = [];
    }
    const index = favoritosDB[userId].indexOf(termoId);
    if (index > -1) {
        // Remover
        favoritosDB[userId].splice(index, 1);
        return false; // Não favoritado
    } else {
        // Adicionar
        favoritosDB[userId].push(termoId);
        return true; // Favoritado
    }
};