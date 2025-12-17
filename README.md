# 📱 Mobile Playground - Sistema Completo

Playground interativo para desenvolvimento mobile React/TypeScript com preview em tempo real.

## 🎯 Estrutura do Projeto

```
mobile-playground/
├── src/
│   ├── main.tsx                    # Ponto de entrada da aplicação
│   ├── index.css                   # Estilos globais
│   ├── App.tsx                     # Gerenciador de modos (Lite/Pro)
│   │
│   ├── modes/
│   │   ├── LiteMode.tsx           # Interface simplificada
│   │   └── ProMode.tsx            # Interface profissional (em desenvolvimento)
│   │
│   ├── components/
│   │   ├── PhoneFrame.tsx         # Mockup realista de celular
│   │   ├── ResizablePanel.tsx     # Painel redimensionável
│   │   ├── Sidebar.tsx            # Barra lateral com ícones
│   │   ├── CodeEditor.tsx         # Editor Ace integrado
│   │   ├── DeviceSelector.tsx     # Seletor de dispositivos
│   │   │
│   │   └── panels/
│   │       ├── EditorPanel.tsx    # Painel de edição de código
│   │       ├── ImportPanel.tsx    # Painel de importação
│   │       ├── ExportPanel.tsx    # Painel de exportação
│   │       ├── AIPanel.tsx        # Painel de IA
│   │       └── NewProjectPanel.tsx # Painel de novo projeto
│   │
│   ├── utils/
│   │   ├── compiler.ts            # Compilação Babel
│   │   ├── fileHandler.ts         # Import/Export arquivos
│   │   └── constants.ts           # Constantes (devices, exemplos, etc)
│   │
│   └── styles/
│       ├── editor.css             # Estilos do Ace Editor
│       └── panels.css             # Estilos dos painéis
│
├── package.json
├── tsconfig.json
├── vite.config.ts
└── README.md
```

## 🚀 Como Usar

### 1. **Instale as Dependências**

```bash
npm install
```

### 2. **Inicie o Servidor de Desenvolvimento**

```bash
npm run dev
```

### 3. **Acesse no Navegador**

```
http://localhost:5173
```

## 📦 Dependências Necessárias

Adicione ao seu `package.json`:

```json
{
  "dependencies": {
    "react": "^18.2.0",
    "react-dom": "^18.2.0",
    "react-ace": "^10.1.0",
    "ace-builds": "^1.23.0",
    "@babel/standalone": "^7.23.0",
    "jszip": "^3.10.1",
    "lucide-react": "^0.263.1"
  },
  "devDependencies": {
    "@types/react": "^18.2.0",
    "@types/react-dom": "^18.2.0",
    "@vitejs/plugin-react": "^4.0.0",
    "typescript": "^5.0.0",
    "vite": "^4.3.0",
    "tailwindcss": "^3.3.0"
  }
}
```

## 🎨 Recursos Implementados

### ✅ **Modo Lite**

1. **Editor de Código**
   - Syntax highlighting
   - Auto-complete
   - Compilação automática (700ms delay)
   - Console integrado
   - Exemplos prontos (Login, Dashboard, Profile, Todo List)

2. **Importação**
   - Arquivo único (.tsx, .ts)
   - Projeto ZIP completo
   - Drag & drop (planejado)

3. **Exportação**
   - Arquivo atual (App.tsx)
   - Projeto completo (ZIP com Vite configurado)

4. **Preview Mobile**
   - Mockup realista de telefone
   - 8 dispositivos pré-configurados
   - Modo personalizado (custom)
   - Tela inteira

5. **Assistente IA**
   - 4 provedores (Claude, GPT-4, Gemini, Llama)
   - Exemplos de prompts
   - Interface preparada para integração

6. **Painel Ajustável**
   - Redimensionar com mouse
   - Largura mín: 350px, máx: 800px
   - Smooth transitions

### ⏳ **Modo Pro** (Em Desenvolvimento)

- Terminal integrado
- Git version control
- Múltiplos arquivos/abas
- Debug tools
- Hot reload avançado

## 🛠️ Como Funciona

### **Compilação**

O código TypeScript/React é compilado em tempo real usando Babel:

```typescript
// utils/compiler.ts
1. Substitui imports externos por CDN (esm.sh)
2. Compila TSX para JS com Babel
3. Gera HTML com React injetado
4. Retorna HTML para o iframe
```

### **Preview**

O preview roda em um `<iframe>` sandboxed com:
- React 18 via esm.sh
- Tailwind CSS via CDN
- Console interceptor (captura logs)
- Error handling

### **Painéis Ajustáveis**

```typescript
// components/ResizablePanel.tsx
- Mouse down no handle
- Track mousemove
- Atualiza largura
- Clamp entre min/max
```

## ⌨️ Atalhos de Teclado

| Atalho | Ação |
|--------|------|
| `Ctrl/Cmd + S` | Compilar código |
| `Ctrl/Cmd + K` | Limpar editor |

## 🎯 Próximos Passos

### **Prioridade Alta**
- [ ] Integração real com APIs de IA
- [ ] Sistema de compartilhamento (gerar links)
- [ ] Salvar projetos no localStorage
- [ ] Melhorar import de ZIP (múltiplos arquivos)

### **Prioridade Média**
- [ ] Drag & drop para arquivos
- [ ] Dark mode
- [ ] Mais exemplos de templates
- [ ] Histórico de código (undo/redo)

### **Prioridade Baixa**
- [ ] Modo Pro completo
- [ ] Colaboração em tempo real
- [ ] Integração com GitHub
- [ ] Analytics de uso

## 🐛 Problemas Conhecidos

1. **ZIP Import**: Atualmente só carrega arquivo principal, não resolve dependências entre múltiplos arquivos
2. **IA**: Apenas interface, sem integração real (precisa API keys)
3. **Compartilhar**: Função não implementada
4. **Console**: Só captura console.log, error e warn (não captura network, etc)

## 💡 Dicas de Desenvolvimento

### **Adicionar Novo Exemplo**

```typescript
// utils/constants.ts
export const EXAMPLES = [
  ...
  {
    name: 'Meu Exemplo',
    code: `export default function App() { ... }`
  }
];
```

### **Adicionar Novo Dispositivo**

```typescript
// utils/constants.ts
export const DEVICES = [
  ...
  { label: 'iPad Pro', width: 1024, height: 1366 }
];
```

### **Customizar Editor**

```typescript
// components/CodeEditor.tsx
// Altere theme, fontSize, etc
<AceEditor theme="monokai" fontSize={16} ... />
```

## 📄 Licença

MIT License - Use como quiser! 🎉

## 🤝 Contribuindo

Sinta-se à vontade para:
- Reportar bugs
- Sugerir features
- Fazer pull requests
- Melhorar a documentação

---

**Desenvolvido com ❤️ para a comunidade React**