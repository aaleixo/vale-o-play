// Pôsteres vêm do TMDB e são carregados direto dos servidores deles.
// O repositório guarda só o caminho (`tmdb_poster` na ficha), nunca o arquivo.
const BASE_DE_IMAGENS = 'https://image.tmdb.org/t/p';

export const urlDoPoster = (caminho, tamanho = 'w342') => `${BASE_DE_IMAGENS}/${tamanho}${caminho}`;

// Texto de crédito exigido pelo TMDB, sem tradução nem alteração.
export const AVISO_TMDB = 'This product uses the TMDB API but is not endorsed or certified by TMDB.';
