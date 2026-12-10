# BRASA — análise do perfil e estrutura do site (brief para o Codex)

Projeto: site interativo do universo BRASA, parceria NQS × @kauaniversoo.
Pasta do site: `Documents\Codex\2026-11-04\ac\brasa-universo`.
Regra: tudo que está aqui saiu do perfil e das legendas dos 3 episódios. O que não aparece nos vídeos está marcado como **[confirmar com o Kauan]**. Não inventar história, nome de classe ou preço sem confirmação.

---

## 1. Análise do perfil @kauaniversoo

| Item | O que tem hoje |
| --- | --- |
| Nome | Kauan · Séries e Animações com IA |
| Tamanho | 3 posts, 1.461 seguidores, 8 seguindo (perfil novo) |
| Bio | Séries e animações de psicologia com IA · vídeos de música e séries de RPG · "comenta qual será a próxima decisão do próximo EP" · by Kauan |
| Link | tiktok.com/@seriekauan |
| Formato | Série em episódios, capa vertical com selo "EPISÓDIO N", título grande em amarelo e branco, personagem na frente de um monstro |
| Gancho fixo | Toda legenda termina com uma pergunta para o público ("qual classe você seria?", "quem está olhando pra ele?", "venderia por R$ 400?") + "Segue @kauaniversoo para não perder o próximo" |
| Hashtags | #animação #animation #claudecode #rpg #gamer |

**O que funciona:** história de superação fácil de se identificar (o garoto zoado na escola), estrutura de RPG (nível, inventário, chefe, loot) e a pergunta no fim que puxa comentário. A série já tem uma marca visual forte: o logo BRASA com chama e diamante.

**O que falta e o site resolve:** um lugar fixo para quem chega agora entender a história desde o EP 1, conhecer o mundo e virar lead (e-mail/WhatsApp). Hoje tudo depende do feed, que só tem 3 posts.

---

## 2. Bíblia do universo (só o que está nos vídeos)

**Premissa:** "Todo mundo ria dele na escola. Ele esperou dois anos, juntou cada centavo e apostou tudo em um jogo." No BRASA ninguém escolhe a própria classe: **a cápsula lê a sua vida e escolhe por você.**

| Episódio | Título | O que acontece | Pergunta ao público |
| --- | --- | --- | --- |
| EP 1 | O jogo leu a vida dele | Lucas entra na cápsula do BRASA. Tela "Seja bem-vindo ao mundo de BRASA · Jogador: Lucas". A cápsula lê a vida dele ("Paciente") e escolhe a classe **Assassino**. | "Se ela lesse a sua vida, qual classe você seria?" |
| EP 2 | A primeira marca | Nível 1, inventário vazio, uma adaga enferrujada. Lucas enfrenta um lobo de cinzas e, diferente da escola, levanta. Alguém observa no final. | "Quem é que está olhando pra ele?" |
| EP 3 | As duas adagas | Riram da roupa rasgada e da adaga velha. Ele desce sozinho na mina, derrota o gigante de pedra e volta com o coração do gigante. Ganha as **Presas Gêmeas** (duas adagas). | "Venderia as Presas Gêmeas por R$ 400 ou ficaria com elas?" |

**Personagens e itens:** Lucas (capuz marrom, roupa rasgada) · a cápsula · lobo de cinzas · gigante de pedra com cristais e coração de lava · ferreiro · Presas Gêmeas · adaga enferrujada.
**Classe do Lucas: Assassino** (o encapuzado roxo de olhos amarelos é o emblema da classe, não um vilão). Traço lido pela cápsula: **Paciente**. Habilidades: **Marca de Brasa** e **Fio de Brasa**. A leitura completa, cena a cena, está em `FRAMES.md`, inclusive o **EP 4 inédito** (o Corvo, a recompensa de R$ 1.000 e as guildas Serpente e Sol Rubro). Nada do EP 4 vai ao ar antes do Kauan postar.

**Ambientes (as três luzes do site):**
1. **Cápsula** — vermelho e âmbar, chama do logo, interface de jogo.
2. **Floresta** — verde, raios de luz entre as árvores, partículas (onde o lobo aparece).
3. **Vila/cidade** — noite azul com janelas acesas, HUD e silhuetas.
4. **Mina** — laranja e pedra, cristais azuis (EP 3).

---

## 3. Estrutura do site

Uma página única com rolagem cinematográfica, mais duas páginas de produto. Funciona no celular primeiro, porque o público vem do Reels.

### Abertura (a entrada no jogo)
1. Tela preta → a cápsula abre com vapor e luz âmbar.
2. Lucas entra, a tampa fecha, **clarão** (branco → laranja).
3. Painel "SEJA BEM-VINDO AO MUNDO DE BRASA · JOGADOR: VOCÊ" com botão **Entrar no jogo**.
4. Botão **Pular intro** desde o primeiro segundo; som só depois de um toque (navegador bloqueia áudio automático); `prefers-reduced-motion` troca a animação por um fade.

### Mapa do mundo (navegação principal)
A cidade à noite vira o menu: cada construção iluminada é uma seção. HUD no topo com "Nível", "Inventário" e "Missões" (as seções do site).

| Lugar no mapa | Seção | Conteúdo |
| --- | --- | --- |
| Cápsula | **A história** | Premissa + os 3 episódios em ordem, com capa, legenda e link para o reel |
| Taverna | **Qual seria a sua classe?** | Quiz curto (5 perguntas sobre a vida da pessoa) que devolve uma classe e pede e-mail/WhatsApp para mostrar o resultado completo. Nomes de classe **[confirmar com o Kauan]** |
| Bestiário | **Monstros e itens** | Cards virando: lobo de cinzas, gigante de pedra, Presas Gêmeas, adaga enferrujada, com raridade estilo RPG |
| Mural | **Teorias da comunidade** | As perguntas de cada episódio e as respostas mais curtidas (atualizado à mão no começo) |
| Forja | **Aprenda a criar (curso)** | Página de venda do curso |
| Biblioteca | **Ebook do BRASA** | Página do ebook |
| Portão | **Próximo episódio** | Contagem regressiva + "segue o @kauaniversoo" + TikTok |

### Rodapé
"BRASA · uma série de @kauaniversoo · site em parceria com NQS" + links Instagram, TikTok e WhatsApp.

---

## 4. Produtos (parte gratuita e parte paga)

| Nível | Nome sugerido | O que entrega | Preço |
| --- | --- | --- | --- |
| Grátis | **Kit Nível 1** | Ebook curto: a bíblia do BRASA (personagens, mundo, os 3 episódios) + o roteiro do EP 1 comentado + 1 aula em vídeo "como saiu o primeiro episódio" | Grátis em troca de e-mail/WhatsApp |
| Pago | **Ebook completo do BRASA** | Tudo do mundo compilado: roteiros dos episódios, fichas de personagem, artes, bastidores | **[definir com o Kauan]** |
| Pago | **Curso: crie sua série animada com IA** | Módulos: 1) ideia e personagem; 2) roteiro em episódios com gancho e pergunta final; 3) visual consistente do personagem; 4) animação e cenas; 5) voz, som e edição; 6) postar, legenda e crescer no Reels | **[definir com o Kauan]** |

A sequência de venda: o quiz e o Kit Nível 1 captam o contato → a página do ebook e a do curso vendem. Pagamento pode usar o mesmo Mercado Pago que a NQS já usa no site de camisas **[confirmar se a venda sai pela conta do Kauan ou da NQS]**.

---

## 5. Textos prontos

- **Título da abertura:** "A cápsula vai ler a sua vida."
- **Subtítulo:** "No BRASA, ninguém escolhe a própria classe. Acompanhe o Lucas e descubra a sua."
- **Botões:** Entrar no jogo · Pular intro · Descobrir minha classe · Baixar o Kit Nível 1 · Quero aprender a criar
- **Chamada do curso:** "Você assiste a série. Agora aprenda a fazer a sua: personagem, roteiro, animação e o gancho que faz o público comentar."
- **Chamada do ebook:** "Todo o mundo do BRASA num lugar só: história, personagens, monstros e os roteiros por trás de cada episódio."

---

## 6. Para o Codex ficar atento

- O visual dos vídeos é do Kauan: usar artes dele só com o arquivo original enviado por ele. Até lá, usar recortes de tela apenas como referência e construir cenário próprio no mesmo estilo (cores e luz da tabela acima).
- Desempenho: cenas em CSS/canvas leves, imagens WebP, nada de vídeo pesado na abertura (o público está no 4G).
- Acessibilidade: botão de pular sempre visível, textos legíveis por cima dos cenários, foco visível no teclado.
- Publicação no padrão NQS: subdomínio `brasa.notquitestock.com.br` **[confirmar com o usuário]**.
