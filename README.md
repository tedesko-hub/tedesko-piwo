# EndoPed — Calculadora de Endocrinologia Pediátrica

Aplicação web completa para cálculos clínicos em endocrinologia pediátrica, construída com React + TypeScript + Vite + Tailwind CSS v4.

## Funcionalidades

| Módulo | Descrição |
|--------|-----------|
| **Curva de Crescimento** | Curvas OMS 2006/2007 (0–19 anos), Z-score e percentil para estatura, peso e perímetro cefálico |
| **Estatura Alvo** | Canal familiar (EAF), velocidade de crescimento, previsão de estatura adulta por Bayley-Pinneau |
| **IMC / Obesidade** | IMC para idade com Z-score OMS, razão cintura/estatura, classificação pediátrica |
| **Hormônio de Crescimento** | Dose por indicação (DGH, Turner, SPW, PIG, BEI, Noonan, SHOX, DRC), IGF-1 Z-score, teste de estímulo |
| **Diabetes / Insulina** | TDD + basal/bolus + relação I:C + fator de correção, HbA1c ↔ glicose média, protocolo de CAD (ISPAD 2022), hipoglicemia |
| **Puberdade / Tanner** | Estadiamento de Tanner (M e F), avaliação de puberdade precoce/atrasada, teste GnRH/Leuprolide, idade óssea |
| **Laboratório** | Cálcio corrigido, TFG Schwartz 2009, tireoide por faixa etária + dose L-T4, adrenal (HC + estresse, equivalências GC), lipídeos |

## Instalação e uso

```bash
npm install
npm run dev      # desenvolvimento
npm run build    # produção
npm run preview  # preview do build
```

## Fontes

- WHO Child Growth Standards (MGRS 2006) — 0–5 anos
- WHO Growth Reference 2007 — 5–19 anos
- ISPAD Clinical Practice Consensus Guidelines 2022
- ESPE (European Society for Paediatric Endocrinology)
- SBP (Sociedade Brasileira de Pediatria)

## Aviso

Uso exclusivo para profissionais de saúde. Sempre verificar doses e condutas com as diretrizes vigentes e o contexto clínico individual.
