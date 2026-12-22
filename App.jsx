import { useEffect, useRef, useState } from 'react';
import Adjust from './components/Adjust.jsx';
import { DEFAULTS, cropSquare, fileToCanvas, flip, render, rotate } from './lib/image.js';
import { upscale } from './lib/upscale.js';

export default function App() {
  const canvasRef = useRef(null);
  const [original, setOriginal] = useState(null);
  const [base, setBase] = useState(null);
  const [values, setValues] = useState(DEFAULTS);
  const [text, setText] = useState('');
  const [compare, setCompare] = useState(false);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('Pilih foto untuk mulai.');

  useEffect(() => {
    if (!base) return;
    if (compare) render(canvasRef.current, original, DEFAULTS, '');
    else render(canvasRef.current, base, values, text);
  }, [original, base, values, text, compare]);

  async function open(event) {
    const file = event.target.files[0];
    event.target.value = '';
    if (!file) return;
    try {
      const canvas = await fileToCanvas(file);
      setOriginal(canvas);
      setBase(canvas);
      setValues(DEFAULTS);
      setText('');
      setMessage(`Foto dimuat: ${canvas.width} × ${canvas.height}`);
    } catch {
      setMessage('File tidak bisa dibaca. Coba JPG atau PNG.');
    }
  }

  async function enhance() {
    if (Math.max(base.width, base.height) > 2000) {
      setMessage('Foto sudah besar, tidak diproses lagi.');
      return;
    }
    setBusy(true);
    setMessage('Menyiapkan AI…');
    try {
      const result = await upscale(base, (p) => setMessage(`Proses HD ${p}%`));
      setBase(result);
      setMessage(`Selesai: ${result.width} × ${result.height}`);
    } catch (error) {
      console.error(error);
      setMessage('HD gagal. Cek internet, atau coba foto yang lebih kecil.');
    } finally {
      setBusy(false);
    }
  }

  function save() {
    canvasRef.current.toBlob((blob) => {
      const link = document.createElement('a');
      link.href = URL.createObjectURL(blob);
      link.download = 'foto-edit.jpg';
      link.click();
      setTimeout(() => URL.revokeObjectURL(link.href), 1000);
    }, 'image/jpeg', 0.92);
  }

  const locked = !base || busy;

  return (
    <main>
      <h1>Editor foto HD</h1>
      <label className="file">
        Pilih foto
        <input type="file" accept="image/*" onChange={open} disabled={busy} />
      </label>
      <div className="stage">
        {base ? <canvas ref={canvasRef} /> : <p>Belum ada foto</p>}
      </div>
      <p role="status">{message}</p>
      <fieldset disabled={locked}>
        <div className="row">
          <button className="primary" onClick={enhance}>HD AI 2x</button>
          <button onPointerDown={() => setCompare(true)} onPointerUp={() => setCompare(false)}
            onPointerLeave={() => setCompare(false)} onPointerCancel={() => setCompare(false)}>
            Tahan: asli
          </button>
          <button onClick={() => setBase(rotate(base))}>Putar</button>
          <button onClick={() => setBase(flip(base))}>Cermin</button>
          <button onClick={() => setBase(cropSquare(base))}>Potong 1:1</button>
          <button onClick={() => { setBase(original); setValues(DEFAULTS); setText(''); }}>Reset</button>
        </div>
        <Adjust values={values} onChange={setValues} />
        <input type="text" value={text} placeholder="Tulis teks di foto" aria-label="Teks"
          onChange={(e) => setText(e.target.value)} />
        <button className="primary" onClick={save}>Simpan foto</button>
      </fieldset>
    </main>
  );
}
