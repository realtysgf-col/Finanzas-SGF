import { GoogleGenAI, Type } from "@google/genai";
import { Investment, PortfolioStats, AIRecommendation, LeverageInfo } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || "" });

export async function getLeverageAdvice(initialBalance: number, leverage: LeverageInfo): Promise<string> {
  const prompt = `
    Como experto financiero, analiza el siguiente crédito de inversión y sugiere estrategias para pagar menos intereses y liquidarlo antes.
    
    Detalles del Crédito:
    - Monto del Crédito: $${initialBalance}
    - Fuente: ${leverage.source} (${leverage.sourceName})
    - Valor de Cuota: $${leverage.installmentValue}
    - Plazo: ${leverage.durationMonths} meses
    - Interés Mensual Calculado: ${leverage.monthlyInterestRate}%
    - Interés Anual (E.A.): ${leverage.annualInterestRate}%
    - Total a Pagar al finalizar: $${leverage.totalAmountPaid}
    
    Proporciona 3 consejos específicos y accionables para optimizar este crédito. Sé breve y directo.
  `;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: prompt,
    });
    return response.text || "No se pudo generar el consejo en este momento.";
  } catch (error) {
    console.error("Error generating leverage advice:", error);
    return "Error al conectar con la IA para obtener consejos de crédito.";
  }
}

export async function getPortfolioAnalysis(investments: Investment[], stats: PortfolioStats): Promise<{ recommendations: AIRecommendation[], summary: string }> {
  if (investments.length === 0) {
    return { recommendations: [], summary: "Agregue inversiones para comenzar el análisis." };
  }

  const prompt = `
    Analiza el siguiente portafolio de inversiones y genera recomendaciones estratégicas.
    
    Estadísticas Generales:
    - Capital Total Invertido: ${stats.totalInvested}
    - Valor Actual del Portafolio: ${stats.currentPortfolioValue}
    - ROI General: ${stats.overallROI}%
    - Nivel de Riesgo Promedio: ${stats.averageRiskScore}/100
    
    Inversiones:
    ${investments.map(inv => `- ${inv.name}: Tipo: ${inv.type}, Capital: ${inv.capital}, ROI Actual: ${inv.actualROI || 0}%, Riesgo: ${inv.riskLevel}`).join('\n')}
    
    Genera un resumen ejecutivo y una lista de recomendaciones accionables.
  `;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-3.1-pro-preview",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            summary: { type: Type.STRING, description: "Resumen ejecutivo del portafolio" },
            recommendations: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  type: { type: Type.STRING, enum: ["diversification", "concentration", "reinvestment", "risk", "optimization"] },
                  title: { type: Type.STRING },
                  description: { type: Type.STRING },
                  actionable: { type: Type.STRING }
                },
                required: ["type", "title", "description", "actionable"]
              }
            }
          },
          required: ["summary", "recommendations"]
        }
      }
    });

    const result = JSON.parse(response.text || "{}");
    return {
      summary: result.summary || "No se pudo generar el resumen.",
      recommendations: result.recommendations || []
    };
  } catch (error) {
    console.error("Error generating portfolio analysis:", error);
    return { recommendations: [], summary: "Error al conectar con la IA." };
  }
}

export async function getMonthlyReportAnalysis(investments: Investment[], month: string): Promise<string> {
  const prompt = `
    Genera un resumen mensual para el mes de ${month} basado en estas inversiones:
    ${investments.map(inv => `- ${inv.name}: ROI: ${inv.actualROI || 0}%, Tipo: ${inv.type}`).join('\n')}
    
    El resumen debe ser breve, profesional y motivador.
  `;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: prompt,
    });
    return response.text || "Resumen no disponible.";
  } catch (error) {
    console.error("Error generating monthly report:", error);
    return "Error al generar el reporte mensual.";
  }
}
