package com.example.Feynmind.rag;

import java.util.*;

public class KnowledgeGraph {
    public static class Node {
        public final String concept;
        public Node(String concept) { this.concept = concept; }
    }
    public static class Edge {
        public final String from;
        public final String to;
        public final String relation;
        public Edge(String from, String to, String relation) {
            this.from = from;
            this.to = to;
            this.relation = relation;
        }
    }

    private final Map<String, Node> nodes = new HashMap<>();
    private final List<Edge> edges = new ArrayList<>();

    public void addNode(String concept) {
        nodes.putIfAbsent(concept, new Node(concept));
    }
    public void addEdge(String from, String to, String relation) {
        addNode(from);
        addNode(to);
        edges.add(new Edge(from, to, relation));
    }
    public Collection<Node> getNodes() { return nodes.values(); }
    public List<Edge> getEdges() { return edges; }
}
