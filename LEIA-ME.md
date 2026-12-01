# Landing page de teste: Professor Georg Barros

## Abrir no seu computador

    node server.js

Depois acesse http://localhost:3000

## Marca, fotos e vídeo
- Cores da logo: marinho #0a2444 e laranja #f46224 (início do `public/styles.css`).
- Vídeo: `public/assets/apresentacao.mp4`. Para trocar, substitua o arquivo ou edite `public/config.js`.
  Só aparece no pop-up, 45 segundos após abrir a página (`abrirAposSegundos`). Começa sem som, com o botão "Ativar som".
- Fotos recortadas: `public/assets/prof-*.webp`, com cópia em PNG. `ferramentas/recortar.js` refaz os PNGs
  e a logo a partir dos originais (feito para estas fotos de fundo liso). Os WebP foram gerados à parte.
- Imagem de compartilhamento: `public/assets/og-capa.jpg` (1200x630).
- A logo recebida tem só 263x67. Peça o arquivo original em SVG ou PNG grande para ficar nítida.

## Publicação
- Site: https://curso-auditor-fiscal-controladoria.vercel.app
- Código: https://github.com/miguelneto01/curso-auditor-fiscal-controladoria (público)
- Cada envio para o ramo main publica de novo na Vercel.
- Endereços .vercel.app saem com noindex (vercel.json): o Google não os lista. Com domínio próprio a
  página passa a ser indexável. Troque então o endereço em index.html, robots.txt e sitemap.xml.
- Prazo por IP na Vercel: o server.js não roda lá. Sem banco, o prazo fica no navegador da pessoa.
  Para valer por IP no servidor, adicione um Redis (Upstash) no painel Storage do projeto, ligue ao
  projeto e publique de novo. A função api/oferta.js usa as variáveis automaticamente.

## Prazo da oferta por IP
- Vence às 23h59 (horário de Brasília) do dia seguinte à primeira visita daquele IP.
- Recarregar, limpar o navegador ou usar aba anônima não reinicia o prazo (com o `server.js`).
- O IP é gravado só como hash em `data/visitantes.json`. Não publique a pasta `data/`.
- Para zerar os prazos em testes: pare o servidor, apague `data/visitantes.json` e ligue de novo.
- Limites: quem troca de IP (Wi-Fi para 4G, VPN) ganha novo prazo; pessoas na mesma rede dividem o mesmo.
- Atrás de Nginx ou Cloudflare, inicie com `TRUST_PROXY=1`. O Nginx precisa enviar
  `proxy_set_header X-Real-IP $remote_addr;`. Sem isso, todos os visitantes parecem ter o mesmo IP.
  Com Cloudflare na frente do Nginx, configure o IP real (`CF-Connecting-IP`) no Nginx.
- Sem Node (hospedagem estática), envie só o conteúdo de `public/`. A página consulta o IP em
  api.ipify.org e guarda o prazo no navegador. Essa versão pode ser burlada limpando os dados.

## Antes de publicar de verdade
- [ ] Ao usar domínio próprio, trocar o endereço atual em `index.html`, `robots.txt` e `sitemap.xml`.
- [ ] Trocar os depoimentos fictícios por reais e autorizados (ou remover a seção).
- [ ] Conferir números (aulas, questões, simulados), preços, bônus, garantia e prazo de acesso.
- [ ] Confirmar com o professor a biografia, a idade das informações e a autorização de uso das fotos.
- [ ] Trocar a chamada em vídeo: o apresentador não é o professor e os letreiros estão em inglês.
- [ ] Preencher os links de pagamento em `config.js` (todas as combinações). Os preços precisam
      ser iguais aos cadastrados na plataforma, que é quem de fato cobra e controla o desconto.
- [ ] Ajustar os textos de "página de demonstração" e escrever a política de privacidade.
- [ ] Cadastrar o site no Google Search Console e enviar o sitemap.

## SEO já incluído
Título, descrição, canonical, Open Graph, cartão do X, dados estruturados (curso, professor
e perguntas frequentes), HTML semântico com o texto principal fora do JavaScript, robots.txt e sitemap.
Posição no Google não é garantida: depende também de domínio, conteúdo, velocidade e links.
Enquanto for só teste, o ideal é trocar a tag `robots` do `index.html` para `noindex, nofollow`.
