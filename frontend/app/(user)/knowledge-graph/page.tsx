import React, { useEffect, useState } from 'react';
import ForceGraph2D from 'react-force-graph-2d';

export default function KnowledgeGraph() {
  const [graphData, setGraphData] = useState({ nodes: [], links: [] });
  const [loading, setLoading] = useState(false);
  const [decks, setDecks] = useState<any[]>([]);
  const [selectedDeck, setSelectedDeck] = useState<any>(null);

  useEffect(() => {
    const storedDecks = JSON.parse(localStorage.getItem('decks') || '[]');
    setDecks(storedDecks);
    if (storedDecks.length > 0) setSelectedDeck(storedDecks[0]);
  }, []);

  const fetchGraph = async (fileName: string) => {
    setLoading(true);
    const res = await fetch('http://localhost:8080/api/documents/knowledge-graph', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ fileName })
    });
    const data = await res.json();
    setGraphData({
      nodes: data.nodes.map((n: any) => ({ id: n.concept, label: n.concept })),
      links: data.edges.map((e: any) => ({ source: e.from, target: e.to, label: e.relation }))
    });
    setLoading(false);
  };

  useEffect(() => {
    if (selectedDeck) fetchGraph(selectedDeck.fileName);
  }, [selectedDeck]);

  return (
    <div style={{ width: '100%', height: '600px' }}>
      <h2>Knowledge Graph Visualization</h2>
      <div style={{ marginBottom: 16 }}>
        <label style={{ marginRight: 8 }}>Select Deck:</label>
        <select
          value={selectedDeck ? selectedDeck.fileName : ''}
          onChange={e => {
            const deck = decks.find(d => d.fileName === e.target.value);
            setSelectedDeck(deck);
          }}
          style={{ width: 300, marginRight: 8 }}
        >
          {decks.map(deck => (
            <option key={deck.fileName} value={deck.fileName}>{deck.name} ({deck.fileName})</option>
          ))}
        </select>
        <button onClick={() => selectedDeck && fetchGraph(selectedDeck.fileName)} disabled={loading || !selectedDeck}>
          {loading ? 'Loading...' : 'Build Graph'}
        </button>
      </div>
      <ForceGraph2D
        graphData={graphData}
        nodeLabel="label"
        linkLabel="label"
        width={900}
        height={500}
        nodeAutoColorBy="id"
      />
    </div>
  );
}
