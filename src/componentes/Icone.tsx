const DESENHOS = {
  externo: <path d="M6 3H3v10h10v-3M9 3h4v4M13 3 7 9" />,
  esquerda: <path d="m10 3-5 5 5 5" />,
  direita: <path d="m6 3 5 5-5 5" />,
  baixo: <path d="m3 6 5 5 5-5" />,
  fechar: <path d="m4 4 8 8M12 4l-8 8" />,
  rodar: <path d="M5 3.5v9l7.5-4.5z" />,
  certo: <path d="m3 8.5 3.2 3.2L13 5" />,
  alerta: <path d="M8 2.2 14.3 13.3H1.7zM8 6.5v3M8 11.4v.1" />,
  lupa: (
    <>
      <circle cx="7" cy="7" r="4.5" />
      <path d="m10.5 10.5 3 3" />
    </>
  ),
  copiar: <path d="M6 6h7v7H6zM10 6V3H3v7h3" />,
};
export type NomeIcone = keyof typeof DESENHOS;

export const Icone = ({ nome }: { nome: NomeIcone }) => (
  <svg viewBox="0 0 16 16" aria-hidden="true">
    {DESENHOS[nome]}
  </svg>
);
