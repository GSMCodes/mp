import React, { useState, useMemo } from 'react';
import { Lock, Unlock, Palette, Type, MousePointer2 } from 'lucide-react';

const dummyData = {
  basics: {
    name: "Jane Doe",
    label: "Senior Frontend Developer",
    summary: "Experienced developer focused on building accessible and performant web applications with a passion for clean code and intuitive UX.",
  },
  work: [
    { name: "Tech Corporation", position: "Frontend Lead", summary: "Led the frontend team in migrating a legacy stack to Next.js, improving load times by 40%. Managed a team of 5 developers." },
    { name: "Design Studio", position: "UI Developer", summary: "Developed custom interactive components for high-traffic e-commerce sites." }
  ],
  skills: [
    { name: "Frontend", keywords: ["React", "TypeScript", "Tailwind", "Vite"] },
    { name: "Tools", keywords: ["Git", "Figma", "Docker"] }
  ],
  education: [{ institution: "State University", area: "Computer Science" }]
};

export default function Playground() {
  const [selectedTileId, setSelectedTileId] = useState(null);
  const [isLocked, setIsLocked] = useState(false);

  // 1. Flatten Data into Tiles
  const [tiles, setTiles] = useState(() => {
    const t = [];
    t.push({ id: 'name', title: 'Name', content: dummyData.basics.name, style: { backgroundColor: '#2563eb', color: '#ffffff' } });
    t.push({ id: 'summary', title: 'Summary', content: dummyData.basics.summary, style: { backgroundColor: '#ffffff', color: '#1a1a1a' } });
    
    dummyData.work.forEach((job, i) => {
      t.push({ id: `work-${i}`, title: `Experience: ${job.name}`, content: `${job.position} - ${job.summary}`, style: { backgroundColor: '#ffffff', color: '#1a1a1a' } });
    });

    dummyData.skills.forEach((skill, i) => {
      t.push({ id: `skill-${i}`, title: skill.name, content: skill.keywords.join(", "), style: { backgroundColor: '#f8fafc', color: '#1a1a1a' } });
    });
    
    return t.map(tile => ({ ...tile, fontSize: 14 }));
  });

  const activeTile = tiles.find(t => t.id === selectedTileId);

  const updateStyle = (property, value) => {
    setTiles(prev => prev.map(t => t.id === selectedTileId ? { ...t, [property]: value } : t));
  };

  const updateSubStyle = (property, value) => {
    setTiles(prev => prev.map(t => t.id === selectedTileId ? { ...t, style: { ...t.style, [property]: value } } : t));
  };

  return (
    <div style={{ display: 'flex', height: '100vh', backgroundColor: '#f1f5f9', fontFamily: 'sans-serif' }}>
      
      {/* SIDEBAR */}
      <div style={{ width: '320px', backgroundColor: 'white', borderRight: '1px solid #e2e8f0', padding: '24px', display: 'flex', flexDirection: 'column', gap: '20px', boxShadow: '4px 0 6px -1px rgba(0,0,0,0.05)' }}>
        <h2 style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '1.25rem', margin: 0 }}>
          <Palette size={20} color="#2563eb" /> Designer
        </h2>

        <button 
          onClick={() => setIsLocked(!isLocked)}
          style={{ width: '100%', padding: '12px', borderRadius: '8px', border: 'none', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px', fontWeight: 'bold', transition: '0.2s', backgroundColor: isLocked ? '#fee2e2' : '#2563eb', color: isLocked ? '#991b1b' : 'white' }}
        >
          {isLocked ? <Lock size={18} /> : <Unlock size={18} />}
          {isLocked ? "Draft Mode Off" : "Finalize Layout"}
        </button>

        {activeTile ? (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
            <div style={{ padding: '12px', backgroundColor: '#f8fafc', borderRadius: '6px', border: '1px solid #e2e8f0' }}>
              <p style={{ margin: 0, fontSize: '10px', color: '#64748b', fontWeight: 'bold', textTransform: 'uppercase' }}>Editing</p>
              <p style={{ margin: 0, fontWeight: 'bold' }}>{activeTile.title}</p>
            </div>

            <div>
              <label style={{ fontSize: '12px', fontWeight: 'bold', color: '#475569', display: 'block', marginBottom: '8px' }}>Background</label>
              <input type="color" value={activeTile.style.backgroundColor} onChange={(e) => updateSubStyle('backgroundColor', e.target.value)} style={{ width: '100%', height: '40px', border: 'none', cursor: 'pointer', borderRadius: '4px' }} />
            </div>

            <div>
              <label style={{ fontSize: '12px', fontWeight: 'bold', color: '#475569', display: 'block', marginBottom: '8px' }}>Text Color</label>
              <input type="color" value={activeTile.style.color} onChange={(e) => updateSubStyle('color', e.target.value)} style={{ width: '100%', height: '40px', border: 'none', cursor: 'pointer', borderRadius: '4px' }} />
            </div>

            <div>
              <label style={{ fontSize: '12px', fontWeight: 'bold', color: '#475569', display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '8px' }}>
                <Type size={14} /> Size: {activeTile.fontSize}px
              </label>
              <input type="range" min="12" max="32" value={activeTile.fontSize} onChange={(e) => updateStyle('fontSize', parseInt(e.target.value))} style={{ width: '100%' }} />
            </div>
          </div>
        ) : (
          <div style={{ marginTop: '40px', textAlign: 'center', color: '#94a3b8', fontSize: '14px' }}>
            <MousePointer2 size={32} style={{ margin: '0 auto 12px', opacity: 0.3 }} />
            <p>Select any tile to change its colors and font size.</p>
          </div>
        )}
      </div>

      {/* MASONRY CANVAS */}
      <div style={{ flex: 1, padding: '40px', overflowY: 'auto' }}>
        <div style={{ 
          maxWidth: '900px', 
          margin: '0 auto', 
          columnCount: isLocked ? 2 : 2, // You can increase this to 3
          columnGap: '20px',
        }}>
          {tiles.map((tile) => (
            <div 
              key={tile.id}
              onClick={() => setSelectedTileId(tile.id)}
              style={{ 
                ...tile.style,
                fontSize: `${tile.fontSize}px`,
                breakInside: 'avoid', // Crucial for masonry: prevents tile from splitting across columns
                marginBottom: '20px',
                padding: '24px',
                borderRadius: '12px',
                boxShadow: selectedTileId === tile.id ? '0 0 0 3px #2563eb' : '0 4px 6px -1px rgba(0,0,0,0.1)',
                cursor: 'pointer',
                transition: 'transform 0.2s, box-shadow 0.2s',
                border: '1px solid #e2e8f0'
              }}
              onMouseEnter={(e) => !isLocked && (e.currentTarget.style.transform = 'translateY(-4px)')}
              onMouseLeave={(e) => !isLocked && (e.currentTarget.style.transform = 'translateY(0)')}
            >
              <span style={{ fontSize: '10px', fontWeight: 'bold', textTransform: 'uppercase', letterSpacing: '0.05em', opacity: 0.6, display: 'block', marginBottom: '8px' }}>
                {tile.title}
              </span>
              <div style={{ lineHeight: 1.6 }}>{tile.content}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}