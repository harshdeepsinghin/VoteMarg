export default function Loading() {
  return (
    <div style={{
      minHeight:'100vh', background:'#FAFAF8',
      display:'flex', flexDirection:'column', alignItems:'center', justifyContent:'center',
      gap:16,
    }}>
      {/* Tricolour spinner */}
      <div style={{
        width:40, height:40, borderRadius:'50%',
        border:'3px solid #F3F4F6',
        borderTopColor:'#F97316',
        animation:'spin 0.8s linear infinite',
      }}/>
      <p style={{color:'#9CA3AF', fontSize:'0.875rem', fontWeight:500}}>Loading…</p>
      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    </div>
  );
}
