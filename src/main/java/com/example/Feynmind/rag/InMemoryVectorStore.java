package com.example.Feynmind.rag;

import java.util.*;

public class InMemoryVectorStore {
    public static class Chunk {
        public final String text;
        public final double[] embedding;
        public Chunk(String text, double[] embedding) {
            this.text = text;
            this.embedding = embedding;
        }
    }

    private final List<Chunk> chunks = new ArrayList<>();

    public void addChunk(String text, double[] embedding) {
        chunks.add(new Chunk(text, embedding));
    }

    public List<Chunk> search(double[] queryEmbedding, int topK) {
        PriorityQueue<Chunk> pq = new PriorityQueue<>(Comparator.comparingDouble(c -> -cosineSimilarity(queryEmbedding, c.embedding)));
        for (Chunk chunk : chunks) {
            pq.offer(chunk);
        }
        List<Chunk> topChunks = new ArrayList<>();
        for (int i = 0; i < topK && !pq.isEmpty(); i++) {
            topChunks.add(pq.poll());
        }
        return topChunks;
    }

    private double cosineSimilarity(double[] a, double[] b) {
        double dot = 0.0, normA = 0.0, normB = 0.0;
        for (int i = 0; i < a.length; i++) {
            dot += a[i] * b[i];
            normA += a[i] * a[i];
            normB += b[i] * b[i];
        }
        return dot / (Math.sqrt(normA) * Math.sqrt(normB) + 1e-10);
    }
}
