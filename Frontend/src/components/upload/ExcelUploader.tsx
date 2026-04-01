import { useCallback, useState } from 'react';
import { useDropzone } from 'react-dropzone';
import { motion, AnimatePresence } from 'framer-motion';
import { FileSpreadsheet, X, Check } from 'lucide-react';
import Papa from 'papaparse';
import * as XLSX from 'xlsx';
import axios from 'axios';
import { Profile } from '../../types/index.js';
import { useProfileStore } from '../../store/profileStore.js';

interface ExcelUploaderProps {
  onSuccess?: () => void;
}

export default function ExcelUploader({ onSuccess }: ExcelUploaderProps) {
  const [preview, setPreview] = useState<Profile[]>([]);
  const [isUploading, setIsUploading] = useState(false);
  const [showPreview, setShowPreview] = useState(false);
  const [fileName, setFileName] = useState('');
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const { fetchProfiles } = useProfileStore();

  const onDrop = useCallback((files: File[]) => {
    const file = files[0];
    if (!file) return;
    setFileName(file.name);
    setSelectedFile(file);
    if (file.name.endsWith('.csv')) parseCSV(file);
    else parseExcel(file);
  }, []);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      'text/csv': ['.csv'],
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet': ['.xlsx'],
      'application/vnd.ms-excel': ['.xls'],
    },
    multiple: false,
  });

  const mapRawToProfile = (raw: any[]): Profile[] => {
    const today = new Date().toISOString().split('T')[0];
    return raw.map((row: any) => ({
      date: row.Date || row.date || today,
      name: (row.Name || row.name || '').trim(),
      role: (row.Role || row.role || row.Title || row.title || '').trim(),
      company: (row.Company || row.company || '').trim(),
      category: row.Category || row.category || 'Engineer',
      priority: row.Priority || row.priority || 'Medium',
      linkedInUrl: (row.LinkedIn_URL || row.linkedinUrl || row['LinkedIn URL'] || '').trim(),
      whyConnect: (row.Why_Connect || row.whyConnect || row['Why Connect'] || '').trim(),
      status: 'Pending',
    }));
  };

  const parseCSV = (file: File) => {
    Papa.parse(file, {
      header: true,
      skipEmptyLines: true,
      complete: (r) => {
        const mapped = mapRawToProfile(r.data);
        setPreview(mapped);
        setShowPreview(true);
      },
    });
  };

  const parseExcel = (file: File) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      const result = e.target?.result;
      if (!result) return;
      const wb = XLSX.read(new Uint8Array(result as ArrayBuffer), { type: 'array' });
      const ws = wb.Sheets[wb.SheetNames[0] ?? ''];
      if (!ws) return;
      const raw = XLSX.utils.sheet_to_json(ws);
      const mapped = mapRawToProfile(raw);
      setPreview(mapped);
      setShowPreview(true);
    };
    reader.readAsArrayBuffer(file);
  };

  const handleImport = async () => {
    if (!selectedFile) return;
    setIsUploading(true);
    try {
      const fd = new FormData();
      fd.append('file', selectedFile);
      const res = await axios.post('/api/upload/profiles', fd, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      console.log('Import successful:', res.data);
      
      // Auto-switch to the imported date so user sees the data immediately
      if (preview.length > 0 && preview[0]?.date) {
        useProfileStore.getState().setSelectedDate(preview[0].date);
      }
      
      await fetchProfiles();
      setIsUploading(false);
      setShowPreview(false);
      
      // Notify user of result
      alert(res.data.message || `Successfully imported ${res.data.count} LinkedIn profiles! Your dashboard has been updated.`);
      
      setPreview([]);
      setSelectedFile(null);
      onSuccess?.();
    } catch (err: any) {
      console.error('Upload failed:', err);
      setIsUploading(false);
      const msg = err.response?.data?.error || 'Check the file format and try again.';
      alert(`Import error: ${msg}`);
    }
  };

  return (
    <>
      <div
        {...getRootProps()}
        className={`border-2 border-dashed rounded-xl p-6 text-center cursor-pointer transition-all ${
          isDragActive
            ? 'border-blue-500 bg-blue-50'
            : 'border-slate-200 hover:border-blue-400 hover:bg-slate-50'
        }`}
      >
        <input {...getInputProps()} />
        <FileSpreadsheet className="w-8 h-8 mx-auto mb-2 text-blue-500" />
        <p className="text-xs font-medium text-slate-700 mb-0.5">
          {isDragActive ? 'Drop file here…' : 'Drag & drop CSV or Excel'}
        </p>
        <p className="text-[11px] text-slate-400">or click to browse (.csv, .xlsx, .xls)</p>
      </div>

      <AnimatePresence>
        {showPreview && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4"
            onClick={() => setShowPreview(false)}
          >
            <motion.div
              initial={{ scale: 0.97, y: 12 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.97, y: 12 }}
              className="bg-white rounded-xl shadow-xl max-w-3xl w-full max-h-[80vh] overflow-hidden"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between px-5 py-3.5 border-b border-slate-100">
                <div>
                  <h3 className="text-sm font-bold text-slate-800">Preview Import</h3>
                  <p className="text-[11px] text-slate-400">{fileName} · {preview.length} rows</p>
                </div>
                <button
                  onClick={() => setShowPreview(false)}
                  className="p-1.5 hover:bg-slate-100 rounded-lg transition-colors"
                >
                  <X className="w-4 h-4 text-slate-400" />
                </button>
              </div>

              <div className="overflow-auto max-h-80">
                <table className="w-full text-left">
                  <thead className="bg-slate-50 sticky top-0">
                    <tr>
                      {['Name', 'Role', 'Company', 'Category', 'Status'].map((h) => (
                        <th
                          key={h}
                          className="px-4 py-2 text-[10px] font-bold text-slate-400 uppercase tracking-wider"
                        >
                          {h}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {preview.slice(0, 15).map((p, i) => (
                      <tr key={i} className="text-xs hover:bg-slate-50">
                        <td className="px-4 py-2 text-slate-800 font-medium">{p.name}</td>
                        <td className="px-4 py-2 text-slate-500">{p.role}</td>
                        <td className="px-4 py-2 text-slate-800">{p.company}</td>
                        <td className="px-4 py-2">
                          <span className="text-[10px] bg-slate-100 text-slate-600 px-1.5 py-0.5 rounded-full">
                            {p.category}
                          </span>
                        </td>
                        <td className="px-4 py-2 text-slate-500">{p.status}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                {preview.length > 15 && (
                  <div className="px-4 py-2 text-center text-xs text-slate-400 bg-slate-50">
                    + {preview.length - 15} more rows
                  </div>
                )}
              </div>

              <div className="flex items-center justify-end gap-2 px-5 py-3.5 border-t border-slate-100">
                <button
                  onClick={() => setShowPreview(false)}
                  className="px-3 py-1.5 text-xs font-medium text-slate-600 hover:bg-slate-100 rounded-lg transition-colors"
                >
                  Cancel
                </button>
                <button
                  onClick={handleImport}
                  disabled={isUploading}
                  className="flex items-center gap-1.5 px-3 py-1.5 bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white text-xs font-semibold rounded-lg transition-colors"
                >
                  {isUploading ? (
                    <>
                      <span className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                      Importing…
                    </>
                  ) : (
                    <>
                      <Check className="w-3.5 h-3.5" />
                      Import {preview.length} rows
                    </>
                  )}
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
