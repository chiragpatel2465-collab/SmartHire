export const cosineSimilarity = (vectorA, vectorB) => {
    if (!vectorA.length || !vectorB.length) return 0

    const dot = vectorA.reduce((sum, val, i) => { return sum + (val * vectorB[i]) }, 0)
    const magA = Math.sqrt(vectorA.reduce((sum, val) => (sum + val * val), 0))
    const magB = Math.sqrt(vectorB.reduce((sum, val) => (sum + val * val), 0))

    if (magA === 0 || magB === 0) return 0
    return dot / (magA * magB)
}