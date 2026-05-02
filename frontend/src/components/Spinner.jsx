import '../App.css';

const Spinner = () => {
  return (
    <div className="spinner-page">
      <div className="spinner"></div>
      <p style={{ color: '#94a3b8', fontSize: '16px' }}>Loading...</p>
    </div>
  );
};

export default Spinner;