# SGW Pro - Sistema de Licenciamento Aberama Brasil

## Original Problem Statement
Analisar arquivo HTML de sistema de licenciamento SGW e melhorar com:
- Interface moderna com landing page
- Página principal apresentando o produto
- Campo específico para usuário acessar e fazer conferências/leituras
- Estilo landing page de tecnologia e IA

**Escolhas do Usuário:**
- Opção A+C: Landing Page + Visual Modernizado
- Tema: Manter estilo atual (tons azuis/vidro - glassmorphism)

---

## Architecture & Tech Stack
- **Frontend:** React 19 + Tailwind CSS
- **Backend:** FastAPI (Python)
- **Database:** MongoDB (localStorage para licenças)
- **Styling:** Glassmorphism dark theme, Chivo/Inter/JetBrains Mono fonts

---

## User Personas
1. **Técnico Automotivo** - Gera licenças SGW para clientes
2. **Gerente de Oficina** - Visualiza histórico de licenças
3. **Cliente/Visitante** - Conhece o produto via landing page

---

## Core Requirements (Static)
- [x] Landing page profissional apresentando SGW Pro
- [x] Sistema de geração de licenças
- [x] Validação de CPF/CNPJ
- [x] Validação de VIN (17 caracteres)
- [x] Geração de chave de licença com hash
- [x] Armazenamento local de licenças
- [x] Lista de licenças com busca
- [x] Upload de screenshots
- [x] Visual glass/azul mantendo identidade

---

## What's Been Implemented

### January 2026
- **Landing Page completa:**
  - Hero section com título SGW PRO
  - Estatísticas (10k+ licenças, 500+ oficinas, 99.9% uptime)
  - 6 cards de recursos (Segurança, Geração, Certificados, Histórico, Armazenamento, Anti-Duplicação)
  - Seção de benefícios com checklist
  - CTA final
  - Footer

- **Sistema de Licenciamento:**
  - Formulário completo (Cliente, Veículo, Equipamento, Screenshots)
  - Validação de formulário em tempo real
  - Formatação automática CPF/CNPJ
  - Geração de licença com hash SHA-256
  - Modal de lista de licenças com busca
  - Botões de copiar e ações
  - Toast notifications
  - Armazenamento em localStorage

- **Visual/UX:**
  - Dark theme glassmorphism
  - Animações suaves
  - Design responsivo
  - Ícones Lucide React
  - Cores neon blue/cyan/purple

---

## Prioritized Backlog

### P0 - Done
- [x] Landing page
- [x] Sistema de licenciamento básico
- [x] Validações de formulário
- [x] Geração de licença

### P1 - High Priority
- [ ] Geração de PDF do certificado
- [ ] Autenticação de usuários
- [ ] Backend para persistência de licenças

### P2 - Medium Priority
- [ ] Dashboard com estatísticas reais
- [ ] Exportação de relatórios
- [ ] Notificações por email

### P3 - Low Priority
- [ ] Tema claro opcional
- [ ] Integração com API externa de validação
- [ ] Multi-idioma

---

## Next Tasks
1. Implementar geração de PDF do certificado
2. Adicionar autenticação (JWT ou Google OAuth)
3. Criar backend APIs para persistir licenças no MongoDB
4. Dashboard com métricas reais
