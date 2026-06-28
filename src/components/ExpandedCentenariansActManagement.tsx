import React, { useState, useEffect, useCallback } from 'react';
import { 
  Search, 
  Check, 
  X, 
  AlertCircle,
  Filter, 
  RefreshCw, 
  Award, 
  Sparkles,
  Phone,
  Calendar,
  MapPin,
  Clock,
  Info,
  CheckCircle2,
  ChevronDown,
  User,
  Plus,
  Trash2,
  FileText,
  Building,
  Heart,
  ChevronRight,
  ChevronLeft,
  ClipboardList,
  Upload,
  Paperclip
} from 'lucide-react';
import { cn } from '../lib/utils';
import { API_URL } from '../lib/config';
import toast from 'react-hot-toast';

interface Citizen {
  id: number;
  first_name: string;
  last_name: string;
  middle_name?: string;
  birth_date: string;
  age: number;
  barangay: string;
  contact_number?: string;
  is_verified?: boolean;
  sex?: string;
  id_status?: string;
  scid_number?: string;
  civil_status?: string;
  city_municipality?: string;
  province?: string;
}

interface ApplicationForm {
  citizen_id: number;
  milestone_age: number; // 80, 85, 90, 95, 100
  rrn?: string;
  osca_id_number?: string;
  last_name: string;
  first_name: string;
  middle_name?: string;
  birth_date: string;
  age: number;
  sex: 'Male' | 'Female';
  civil_status: string;
  citizenship: string;
  dual_citizenship_details?: string;
  
  // Addresses
  res_house_num?: string;
  res_street?: string;
  res_barangay: string;
  res_city: string;
  res_province: string;
  res_zip?: string;
  
  perm_house_num?: string;
  perm_street?: string;
  perm_barangay?: string;
  perm_city?: string;
  perm_province?: string;
  perm_zip?: string;

  // Family
  spouse_name?: string;
  spouse_citizenship?: string;
  children: string[]; // Up to 5 children
  representatives: { name: string; relationship: string }[]; // Up to 3 reps

  // Contact
  phone?: string;
  email?: string;

  // Beneficiaries
  primary_beneficiary?: string;
  primary_relationship?: string;
  contingent_beneficiary?: string;
  contingent_relationship?: string;

  // Utilization
  utilization_food: boolean;
  utilization_med_checkup: boolean;
  utilization_medicines: boolean;
  utilization_livelihood: boolean;
  utilization_others: boolean;
  utilization_others_details?: string;

  // Documentary Checklists
  doc_annex_a: boolean;
  doc_id_proof: boolean;
  doc_birth_cert: boolean;
  doc_residency_cert: boolean;
  doc_2x2_pic: boolean;
  doc_full_body_pic: boolean;
  doc_endorsement: boolean;

  // File names for attachments
  doc_annex_a_file?: string;
  doc_id_proof_file?: string;
  doc_birth_cert_file?: string;
  doc_residency_cert_file?: string;
  doc_2x2_pic_file?: string;
  doc_full_body_pic_file?: string;
  doc_endorsement_file?: string;

  // Signatures or Thumbmarks
  signature_type?: 'draw' | 'thumbmark';
  signature_data?: string; // base64 representation of drawing or thumbmark

  // Signatures / Thumbmarks (mock indicators)
  signed_by_applicant: boolean;
  date_applied: string;
}

// Reusable custom document upload zone with drag-and-drop support
interface DocumentUploadZoneProps {
  id: string;
  label: string;
  description: string;
  fileName?: string;
  onFileAttached: (fileName: string) => void;
  onFileRemoved: () => void;
}

function DocumentUploadZone({ id, label, description, fileName, onFileAttached, onFileRemoved }: DocumentUploadZoneProps) {
  const [isDragActive, setIsDragActive] = useState(false);

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setIsDragActive(true);
    } else if (e.type === "dragleave") {
      setIsDragActive(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragActive(false);

    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      const file = e.dataTransfer.files[0];
      onFileAttached(file.name);
      toast.success(`Attached ${file.name}`);
    }
  };

  const handleFileInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      onFileAttached(file.name);
      toast.success(`Attached ${file.name}`);
    }
  };

  return (
    <div
      onDragEnter={handleDrag}
      onDragOver={handleDrag}
      onDragLeave={handleDrag}
      onDrop={handleDrop}
      className={cn(
        "relative border-2 border-dashed rounded-2xl p-5 flex flex-col items-center justify-center text-center transition-all min-h-[140px]",
        fileName 
          ? "border-emerald-200 bg-emerald-50/25" 
          : isDragActive 
            ? "border-indigo-500 bg-indigo-50/40" 
            : "border-slate-200 bg-slate-50/30 hover:border-slate-300 hover:bg-slate-50/60"
      )}
    >
      <input
        type="file"
        id={id}
        className="hidden"
        onChange={handleFileInput}
        accept=".pdf,.png,.jpg,.jpeg"
      />
      
      {fileName ? (
        <div className="space-y-3 w-full">
          <div className="w-10 h-10 rounded-xl bg-emerald-100 flex items-center justify-center text-emerald-600 mx-auto">
            <FileText className="w-5 h-5" />
          </div>
          <div>
            <span className="text-[10px] font-black text-emerald-800 uppercase tracking-wider block font-sans">{label}</span>
            <p className="text-xs font-bold text-slate-800 truncate max-w-xs mx-auto mt-0.5 font-mono">{fileName}</p>
            <p className="text-[10px] text-slate-400 font-medium font-sans mt-0.5">Attached successfully</p>
          </div>
          <div className="flex items-center justify-center gap-2">
            <button
              type="button"
              onClick={onFileRemoved}
              className="text-[10px] font-black text-rose-600 hover:text-rose-800 uppercase tracking-wider font-sans cursor-pointer bg-rose-50 hover:bg-rose-100 px-2.5 py-1 rounded-lg transition-colors"
            >
              Remove
            </button>
            <button
              type="button"
              onClick={(e) => { e.preventDefault(); toast.success(`Viewing ${fileName}`); }}
              className="text-[10px] font-black text-indigo-600 hover:text-indigo-800 uppercase tracking-wider font-sans cursor-pointer bg-indigo-50 hover:bg-indigo-100 px-2.5 py-1 rounded-lg transition-colors"
            >
              Preview
            </button>
          </div>
        </div>
      ) : (
        <label htmlFor={id} className="cursor-pointer space-y-2 block w-full h-full">
          <div className="w-10 h-10 rounded-xl bg-slate-100 flex items-center justify-center text-slate-400 mx-auto group-hover:text-slate-600 transition-colors">
            <Upload className="w-5 h-5" />
          </div>
          <div>
            <span className="text-xs font-bold text-slate-800 block font-sans">{label}</span>
            <p className="text-[10px] text-slate-400 mt-1 max-w-[200px] mx-auto font-sans leading-normal">{description}</p>
          </div>
          <div className="inline-block mt-1 text-[10px] font-black text-indigo-600 uppercase tracking-widest font-sans bg-indigo-50 hover:bg-indigo-100 px-3 py-1.5 rounded-xl transition-all">
            Browse File
          </div>
        </label>
      )}
    </div>
  );
}

// Beautiful signature drawing pad and biometric thumbmark scanner
interface SignaturePadProps {
  signatureType?: 'draw' | 'thumbmark';
  signatureData?: string;
  onSignatureChange: (type: 'draw' | 'thumbmark', data: string) => void;
}

function SignaturePad({ signatureType = 'draw', signatureData, onSignatureChange }: SignaturePadProps) {
  const canvasRef = React.useRef<HTMLCanvasElement | null>(null);
  const [isDrawing, setIsDrawing] = useState(false);
  const [activeTab, setActiveTab] = useState<'draw' | 'thumbmark'>(signatureType);
  const [isScanning, setIsScanning] = useState(false);
  const [scanProgress, setScanProgress] = useState(0);

  // Initialize Canvas
  useEffect(() => {
    if (activeTab === 'draw' && canvasRef.current) {
      const canvas = canvasRef.current;
      const ctx = canvas.getContext('2d');
      if (ctx) {
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
        ctx.lineWidth = 3;
        ctx.strokeStyle = '#1e3a8a'; // dark navy blue ink

        // Clear canvas and draw guideline
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        ctx.beginPath();
        ctx.setLineDash([5, 5]);
        ctx.moveTo(30, canvas.height - 40);
        ctx.lineTo(canvas.width - 30, canvas.height - 40);
        ctx.strokeStyle = '#cbd5e1'; // slate-300
        ctx.lineWidth = 1;
        ctx.stroke();
        ctx.setLineDash([]); // reset

        // Re-set drawing style
        ctx.strokeStyle = '#1e3a8a';
        ctx.lineWidth = 3;
      }
    }
  }, [activeTab]);

  // Handle Mouse Events for Drawing
  const startDrawing = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const rect = canvas.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    ctx.beginPath();
    ctx.moveTo(x, y);
    setIsDrawing(true);
  };

  const draw = (e: React.MouseEvent<HTMLCanvasElement>) => {
    if (!isDrawing) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const rect = canvas.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    ctx.lineTo(x, y);
    ctx.stroke();
  };

  const stopDrawing = () => {
    if (isDrawing && canvasRef.current) {
      setIsDrawing(false);
      // Save canvas state
      const dataUrl = canvasRef.current.toDataURL();
      onSignatureChange('draw', dataUrl);
    }
  };

  // Touch events for mobile compatibility
  const startDrawingTouch = (e: React.TouchEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const rect = canvas.getBoundingClientRect();
    const touch = e.touches[0];
    const x = touch.clientX - rect.left;
    const y = touch.clientY - rect.top;

    ctx.beginPath();
    ctx.moveTo(x, y);
    setIsDrawing(true);
  };

  const drawTouch = (e: React.TouchEvent<HTMLCanvasElement>) => {
    if (!isDrawing) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const rect = canvas.getBoundingClientRect();
    const touch = e.touches[0];
    const x = touch.clientX - rect.left;
    const y = touch.clientY - rect.top;

    ctx.lineTo(x, y);
    ctx.stroke();
  };

  const clearCanvas = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.clearRect(0, 0, canvas.width, canvas.height);
    
    // Draw guideline again
    ctx.beginPath();
    ctx.setLineDash([5, 5]);
    ctx.moveTo(30, canvas.height - 40);
    ctx.lineTo(canvas.width - 30, canvas.height - 40);
    ctx.strokeStyle = '#cbd5e1';
    ctx.lineWidth = 1;
    ctx.stroke();
    ctx.setLineDash([]); // reset

    ctx.strokeStyle = '#1e3a8a';
    ctx.lineWidth = 3;

    onSignatureChange('draw', '');
  };

  // Simulated Biometric Thumbmark Scan
  const startThumbprintScan = () => {
    if (signatureData && activeTab === 'thumbmark') {
      onSignatureChange('thumbmark', '');
      return;
    }

    setIsScanning(true);
    setScanProgress(0);
    toast.loading("Scanning thumbmark... keep finger pressed", { id: "thumb-scan" });

    let progress = 0;
    const interval = setInterval(() => {
      progress += 10;
      setScanProgress(progress);
      if (progress >= 100) {
        clearInterval(interval);
        setIsScanning(false);
        // Beautiful preset thumbprint
        const presetThumbprint = "CAPTURED_THUMBPRINT_OK";
        onSignatureChange('thumbmark', presetThumbprint);
        toast.success("Thumbmark scanned and registered successfully!", { id: "thumb-scan" });
      }
    }, 150);
  };

  const handleThumbUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      const reader = new FileReader();
      reader.onload = (event) => {
        if (event.target?.result) {
          onSignatureChange('thumbmark', event.target.result as string);
          toast.success("Scanned thumbmark uploaded successfully!");
        }
      };
      reader.readAsDataURL(file);
    }
  };

  return (
    <div className="border border-slate-200 rounded-3xl overflow-hidden bg-white shadow-sm">
      <div className="flex border-b border-slate-100 bg-slate-50/50">
        <button
          type="button"
          onClick={() => { setActiveTab('draw'); onSignatureChange('draw', ''); }}
          className={cn(
            "flex-1 py-3 text-xs font-bold tracking-wider uppercase border-r border-slate-100 transition-colors cursor-pointer font-sans",
            activeTab === 'draw' ? "bg-white text-indigo-600" : "text-slate-500 hover:bg-slate-50"
          )}
        >
          ✍️ Draw Signature
        </button>
        <button
          type="button"
          onClick={() => { setActiveTab('thumbmark'); onSignatureChange('thumbmark', ''); }}
          className={cn(
            "flex-1 py-3 text-xs font-bold tracking-wider uppercase transition-colors cursor-pointer font-sans",
            activeTab === 'thumbmark' ? "bg-white text-indigo-600" : "text-slate-500 hover:bg-slate-50"
          )}
        >
          👍 Biometric Thumbmark
        </button>
      </div>

      <div className="p-6 bg-slate-50/20">
        {activeTab === 'draw' ? (
          <div className="space-y-4">
            <div className="relative bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-inner mx-auto max-w-lg">
              <canvas
                ref={canvasRef}
                width={450}
                height={180}
                onMouseDown={startDrawing}
                onMouseMove={draw}
                onMouseUp={stopDrawing}
                onMouseLeave={stopDrawing}
                onTouchStart={startDrawingTouch}
                onTouchMove={drawTouch}
                onTouchEnd={stopDrawing}
                className="w-full h-[180px] bg-slate-50/30 cursor-crosshair touch-none"
              />
              <div className="absolute bottom-3 left-1/2 -translate-x-1/2 text-[10px] font-bold text-slate-400 font-sans tracking-wide pointer-events-none">
                Sign inside this box (touch or use mouse)
              </div>
            </div>
            
            <div className="flex justify-between items-center max-w-lg mx-auto">
              <span className="text-[10px] text-slate-400 font-medium font-sans">
                {signatureData ? "✅ Signature recorded" : "⚠️ Please draw your signature"}
              </span>
              <button
                type="button"
                onClick={clearCanvas}
                className="text-[10px] font-black text-rose-600 hover:text-rose-800 uppercase tracking-widest font-sans cursor-pointer bg-rose-50 hover:bg-rose-100 px-3 py-1.5 rounded-xl transition-all"
              >
                Clear Pad
              </button>
            </div>
          </div>
        ) : (
          <div className="space-y-5 max-w-lg mx-auto text-center">
            {signatureData ? (
              <div className="space-y-3">
                <div className="w-24 h-24 rounded-full border border-emerald-200 bg-emerald-50 flex items-center justify-center text-emerald-600 mx-auto shadow-sm">
                  <svg xmlns="http://www.w3.org/2000/svg" className="w-12 h-12" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M12 11c0 3.517-1.009 6.799-2.753 9.571m-3.44-2.04l.054-.09A13.916 13.916 0 009 11a5 5 0 00-10 0c0 1.017.07 2.019.203 3m-1.218-1.218a9.009 9.009 0 012.218-6.113m14.282 3.393a13.782 13.782 0 01-2.18 5.44m-5.408-13.43a13.911 13.911 0 017.588 5.02m-.804 2.28A9 9 0 0115 12V9m0 0a3 3 0 10-6 0v1" />
                  </svg>
                </div>
                <div>
                  <strong className="text-xs font-bold text-slate-800 block font-sans">Thumbprint Captured</strong>
                  <p className="text-[10px] text-slate-400 mt-0.5 font-sans">Applicant identity registered successfully</p>
                </div>
                <div className="flex items-center justify-center gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => onSignatureChange('thumbmark', '')}
                    className="text-[10px] font-black text-rose-600 hover:text-rose-800 uppercase tracking-wider font-sans cursor-pointer bg-rose-50 hover:bg-rose-100 px-3 py-1.5 rounded-xl transition-colors"
                  >
                    Reset scanner
                  </button>
                </div>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="border border-slate-200 bg-white rounded-2xl p-5 flex flex-col items-center justify-center min-h-[170px] space-y-3 shadow-inner">
                  <button
                    type="button"
                    onMouseDown={startThumbprintScan}
                    onTouchStart={startThumbprintScan}
                    className={cn(
                      "w-16 h-16 rounded-full flex items-center justify-center transition-all cursor-pointer relative overflow-hidden shadow-md",
                      isScanning 
                        ? "bg-indigo-600 scale-95 ring-4 ring-indigo-100" 
                        : "bg-slate-100 text-slate-500 hover:bg-indigo-50 hover:text-indigo-600 border border-slate-200"
                    )}
                  >
                    {isScanning ? (
                      <div className="absolute inset-0 bg-indigo-600 flex items-center justify-center">
                        <span className="text-[10px] text-white font-black">{scanProgress}%</span>
                        <div className="absolute left-0 right-0 h-1 bg-cyan-400 top-0 animate-bounce" />
                      </div>
                    ) : (
                      <svg xmlns="http://www.w3.org/2000/svg" className="w-8 h-8" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M12 11c0 3.517-1.009 6.799-2.753 9.571m-3.44-2.04l.054-.09A13.916 13.916 0 009 11a5 5 0 00-10 0c0 1.017.07 2.019.203 3m-1.218-1.218a9.009 9.009 0 012.218-6.113m14.282 3.393a13.782 13.782 0 01-2.18 5.44m-5.408-13.43a13.911 13.911 0 017.588 5.02m-.804 2.28A9 9 0 0115 12V9m0 0a3 3 0 10-6 0v1" />
                      </svg>
                    )}
                  </button>
                  <div>
                    <span className="text-xs font-bold text-slate-800 block font-sans">Live Scan</span>
                    <p className="text-[9px] text-slate-400 mt-0.5 max-w-[130px] mx-auto font-sans">Click & hold scan button to register thumbprint</p>
                  </div>
                </div>

                <div className="border border-slate-200 bg-white rounded-2xl p-5 flex flex-col items-center justify-center min-h-[170px] space-y-3 relative group">
                  <input
                    type="file"
                    id="thumb-upload-input"
                    className="hidden"
                    onChange={handleThumbUpload}
                    accept=".png,.jpg,.jpeg"
                  />
                  <label htmlFor="thumb-upload-input" className="cursor-pointer flex flex-col items-center space-y-2">
                    <div className="w-12 h-12 rounded-xl bg-slate-100 text-slate-400 flex items-center justify-center group-hover:bg-indigo-50 group-hover:text-indigo-600 transition-colors">
                      <Upload className="w-5 h-5" />
                    </div>
                    <div>
                      <span className="text-xs font-bold text-slate-800 block font-sans">Upload Scanned</span>
                      <p className="text-[9px] text-slate-400 mt-0.5 max-w-[130px] mx-auto font-sans">Drag & drop or upload PNG/JPG file</p>
                    </div>
                  </label>
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

export default function ExpandedCentenariansActManagement({ hideHeader = false }: { hideHeader?: boolean }) {
  // Tabs: 'management' or 'applicants'
  const [activeTab, setActiveTab] = useState<'management' | 'applicants'>('management');

  const [citizens, setCitizens] = useState<Citizen[]>([]);
  const [allMasterlist, setAllMasterlist] = useState<Citizen[]>([]);
  const [filteredCitizens, setFilteredCitizens] = useState<Citizen[]>([]);
  const [filteredApplicants, setFilteredApplicants] = useState<Citizen[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [barangayFilter, setBarangayFilter] = useState('All');
  const [milestoneFilter, setMilestoneFilter] = useState('All');
  const [payoutStatus, setPayoutStatus] = useState<Record<number, string>>({});
  
  // Applications list
  const [submittedApplications, setSubmittedApplications] = useState<Record<number, ApplicationForm>>({});

  // Form states
  const [selectedCitizenForForm, setSelectedCitizenForForm] = useState<Citizen | null>(null);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [formData, setFormData] = useState<ApplicationForm | null>(null);
  const [formStep, setFormStep] = useState<1 | 2>(1);

  // Milestone categories helper
  const getMilestoneCategory = (age: number): string => {
    if (age >= 100) return '100+ (Centenarian)';
    if (age >= 95 && age < 100) return '95 Years Old';
    if (age >= 90 && age < 95) return '90 Years Old';
    if (age >= 85 && age < 90) return '85 Years Old';
    if (age >= 80 && age < 85) return '80 Years Old';
    return 'Under Age';
  };

  const BARANGAYS = [
    'Addition Hills', 'Balong-Bato', 'Batis', 'Corazon de Jesus', 'Ermitaño', 
    'Greenhills', 'Isabelita', 'Kabayanan', 'Little Baguio', 'Maytunas', 
    'Onse', 'Pasadena', 'Pedro Cruz', 'Progreso', 'Rivera', 'Saint Joseph', 
    'Salapan', 'San Perfecto', 'Santa Lucia', 'Tibagan', 'West Crame'
  ];

  const MILESTONES = [
    'All', '80 Years Old', '85 Years Old', '90 Years Old', '95 Years Old', '100+ (Centenarian)'
  ];

  const fetchCitizens = useCallback(async () => {
    setIsLoading(true);
    try {
      const token = localStorage.getItem("token");
      const headers: Record<string, string> = {
        "Accept": "application/json"
      };
      
      if (token && token !== 'undefined' && token !== 'null') {
        headers["Authorization"] = `Bearer ${token}`;
      }

      const url = `${API_URL}/masterlist?per_page=5000`;
      const response = await fetch(url, { headers });
      
      if (!response.ok) {
        throw new Error(`Error: ${response.status} ${response.statusText}`);
      }

      const result = await response.json();
      let rawData: any[] = [];
      if (result.data && Array.isArray(result.data.data)) {
        rawData = result.data.data;
      } else if (Array.isArray(result.data)) {
        rawData = result.data;
      } else if (Array.isArray(result)) {
        rawData = result;
      }

      // Ensure every citizen has a valid numeric id and citizen_id
      const data: Citizen[] = rawData.map((c: any) => {
        const idVal = Number(c.id || c.citizen_id || 0);
        return {
          ...c,
          id: idVal,
          citizen_id: idVal
        };
      });

      setAllMasterlist(data);

      // Filter seniors who are 80+ for Management registry program
      const eligibleSeniors = data.filter((c: Citizen) => c.age >= 80);
      setCitizens(eligibleSeniors);

      // Load mock/local payout statuses from localStorage for persistence in preview
      const savedStatuses = localStorage.getItem('centenarian_payout_statuses');
      if (savedStatuses) {
        setPayoutStatus(JSON.parse(savedStatuses));
      } else {
        // Initialize default statuses
        const initial: Record<number, string> = {};
        eligibleSeniors.forEach(c => {
          initial[c.id] = c.age >= 100 ? 'Document Validation' : 'Pending National Payout';
        });
        setPayoutStatus(initial);
        localStorage.setItem('centenarian_payout_statuses', JSON.stringify(initial));
      }

      // Load submitted applications
      const savedApplications = localStorage.getItem('centenarian_submitted_forms');
      if (savedApplications) {
        setSubmittedApplications(JSON.parse(savedApplications));
      } else {
        setSubmittedApplications({});
      }

    } catch (err: any) {
      console.error("Failed to load eligible citizens:", err);
      toast.error("Failed to load candidate registry");
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchCitizens();
  }, [fetchCitizens]);

  // Handle filtering
  useEffect(() => {
    // 1. Management Filter
    let managementResult = citizens;
    if (searchTerm.trim() !== '') {
      const term = searchTerm.toLowerCase();
      managementResult = managementResult.filter(c => 
        `${c.first_name} ${c.last_name}`.toLowerCase().includes(term) ||
        (c.middle_name && c.middle_name.toLowerCase().includes(term))
      );
    }
    if (barangayFilter !== 'All') {
      managementResult = managementResult.filter(c => c.barangay === barangayFilter);
    }
    if (milestoneFilter !== 'All') {
      managementResult = managementResult.filter(c => getMilestoneCategory(c.age) === milestoneFilter);
    }
    setFilteredCitizens(managementResult);

    // 2. Applicants Table Filter (Display masterlist citizens having approved ID and released status)
    let applicantsResult = allMasterlist.filter(c => {
      const idStatus = (c.id_status || '').toLowerCase();
      return idStatus === 'released' || idStatus === 'approved';
    });
    if (searchTerm.trim() !== '') {
      const term = searchTerm.toLowerCase();
      applicantsResult = applicantsResult.filter(c => 
        `${c.first_name} ${c.last_name}`.toLowerCase().includes(term) ||
        (c.middle_name && c.middle_name.toLowerCase().includes(term))
      );
    }
    if (barangayFilter !== 'All') {
      applicantsResult = applicantsResult.filter(c => c.barangay === barangayFilter);
    }
    setFilteredApplicants(applicantsResult);

  }, [citizens, allMasterlist, searchTerm, barangayFilter, milestoneFilter]);

  const updateStatus = (citizenId: number, status: string) => {
    const updated = { ...payoutStatus, [citizenId]: status };
    setPayoutStatus(updated);
    localStorage.setItem('centenarian_payout_statuses', JSON.stringify(updated));
    toast.success("Validation status updated successfully");
  };

  const handleApplyClick = (citizen: Citizen) => {
    let defaultMilestone = 80;
    if (citizen.age >= 100) defaultMilestone = 100;
    else if (citizen.age >= 95) defaultMilestone = 95;
    else if (citizen.age >= 90) defaultMilestone = 90;
    else if (citizen.age >= 85) defaultMilestone = 85;
    else defaultMilestone = 80;

    const existingForm = submittedApplications[citizen.id];

    if (existingForm) {
      setFormData(existingForm);
    } else {
      setFormData({
        citizen_id: citizen.id,
        milestone_age: defaultMilestone,
        rrn: '',
        osca_id_number: citizen.scid_number || `OSCA-SJ-${citizen.id.toString().padStart(5, '0')}`,
        last_name: citizen.last_name,
        first_name: citizen.first_name,
        middle_name: citizen.middle_name || '',
        birth_date: citizen.birth_date || '',
        age: citizen.age,
        sex: (citizen.sex === 'Female' || citizen.sex === 'F') ? 'Female' : 'Male',
        civil_status: citizen.civil_status || 'Single',
        citizenship: 'Filipino',
        dual_citizenship_details: '',
        
        res_house_num: '',
        res_street: '',
        res_barangay: citizen.barangay || '',
        res_city: citizen.city_municipality || 'San Juan',
        res_province: citizen.province || 'Metro Manila',
        res_zip: '1500',

        perm_house_num: '',
        perm_street: '',
        perm_barangay: citizen.barangay || '',
        perm_city: citizen.city_municipality || 'San Juan',
        perm_province: citizen.province || 'Metro Manila',
        perm_zip: '1500',

        spouse_name: '',
        spouse_citizenship: 'Filipino',
        children: ['', '', ''],
        representatives: [
          { name: '', relationship: '' },
          { name: '', relationship: '' }
        ],

        phone: citizen.contact_number || '',
        email: '',

        primary_beneficiary: '',
        primary_relationship: '',
        contingent_beneficiary: '',
        contingent_relationship: '',

        utilization_food: true,
        utilization_med_checkup: true,
        utilization_medicines: true,
        utilization_livelihood: false,
        utilization_others: false,
        utilization_others_details: '',

        doc_annex_a: true,
        doc_id_proof: true,
        doc_birth_cert: true,
        doc_residency_cert: false,
        doc_2x2_pic: false,
        doc_full_body_pic: false,
        doc_endorsement: false,

        doc_annex_a_file: 'Annex_A_Accomplished_Form.pdf',
        doc_id_proof_file: 'PSA_Birth_Certificate.pdf',
        doc_birth_cert_file: 'OSCA_ID_Card.jpg',
        doc_residency_cert_file: '',
        doc_2x2_pic_file: '',
        doc_full_body_pic_file: '',
        doc_endorsement_file: '',

        signature_type: 'draw',
        signature_data: '',

        signed_by_applicant: true,
        date_applied: new Date().toISOString().split('T')[0]
      });
    }

    setSelectedCitizenForForm(citizen);
    setFormStep(1);
    setIsFormOpen(true);
  };

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData) return;

    // Save submission to state and localStorage
    const updatedApps = { ...submittedApplications, [formData.citizen_id]: formData };
    setSubmittedApplications(updatedApps);
    localStorage.setItem('centenarian_submitted_forms', JSON.stringify(updatedApps));

    // Update payout registry status to "Document Validation"
    const updatedPayouts = { ...payoutStatus, [formData.citizen_id]: 'Document Validation' };
    setPayoutStatus(updatedPayouts);
    localStorage.setItem('centenarian_payout_statuses', JSON.stringify(updatedPayouts));

    toast.success(`NCSC Application Form Annex "A" submitted successfully for ${formData.first_name} ${formData.last_name}`);
    setIsFormOpen(false);
    setSelectedCitizenForForm(null);
    setFormData(null);
  };

  const handleNextStep = (e: React.MouseEvent) => {
    const form = document.getElementById('expanded-centenarian-form') as HTMLFormElement | null;
    if (form) {
      if (form.reportValidity()) {
        setFormStep(2);
        form.scrollTo({ top: 0, behavior: 'smooth' });
      }
    } else {
      setFormStep(2);
    }
  };

  // Stats calculation
  const stats = {
    total: citizens.length,
    centenarians: citizens.filter(c => c.age >= 100).length,
    nonagenarians: citizens.filter(c => c.age >= 90 && c.age < 100).length,
    octogenarians: citizens.filter(c => c.age >= 80 && c.age < 90).length,
    paid: Object.values(payoutStatus).filter(s => s === 'Disbursed / Paid').length,
    pending: Object.values(payoutStatus).filter(s => s === 'Pending National Payout' || s === 'Document Validation').length,
    applicationsSubmitted: Object.keys(submittedApplications).length,
  };

  return (
    <div className="space-y-6">
      {!hideHeader && (
        <header className="mb-6">
          <h2 className="text-3xl font-bold tracking-tight text-slate-900">Expanded Centenarians Act Benefit Program (National)</h2>
          <p className="text-slate-500 font-medium mt-1">Registry of local candidates for National milestone cash gifts (80, 85, 90, 95, 100+ years old)</p>
        </header>
      )}

      {/* Info Banner */}
      <div className="bg-gradient-to-r from-indigo-50 to-blue-50 border border-indigo-100 rounded-[2rem] p-6 flex flex-col md:flex-row items-start md:items-center gap-5">
        <div className="w-12 h-12 rounded-2xl bg-indigo-100 flex items-center justify-center text-indigo-600 shrink-0">
          <Info className="w-6 h-6" />
        </div>
        <div className="space-y-1">
          <h4 className="text-sm font-bold text-indigo-950 uppercase tracking-wider">National Level Coordination Notice</h4>
          <p className="text-xs text-indigo-800/80 font-medium leading-relaxed">
            The Expanded Centenarians Act (Republic Act No. 11982) cash gifts are funded and disbursed at the National level via the <strong className="text-indigo-950">National Commission of Senior Citizens (NCSC)</strong> and <strong className="text-indigo-950">DSWD</strong>. The local OSCA office manages verification of local candidates and facilitates submission of required proof of residency and birth credentials.
          </p>
        </div>
      </div>

      {/* Statistics Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm flex items-center justify-between">
          <div>
            <span className="text-slate-400 font-bold uppercase tracking-wider text-[10px] block">Eligible Candidate Pool</span>
            <strong className="text-3xl font-black text-slate-950 mt-1 block">{isLoading ? '...' : stats.total}</strong>
          </div>
          <div className="w-12 h-12 rounded-2xl bg-slate-50 flex items-center justify-center text-slate-600">
            <Award className="w-6 h-6" />
          </div>
        </div>

        <div className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm flex items-center justify-between">
          <div>
            <span className="text-slate-400 font-bold uppercase tracking-wider text-[10px] block">NCSC Annex "A" Forms</span>
            <strong className="text-3xl font-black text-indigo-600 mt-1 block">{isLoading ? '...' : stats.applicationsSubmitted}</strong>
          </div>
          <div className="w-12 h-12 rounded-2xl bg-indigo-50 flex items-center justify-center text-indigo-600">
            <ClipboardList className="w-6 h-6" />
          </div>
        </div>

        <div className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm flex items-center justify-between">
          <div>
            <span className="text-slate-400 font-bold uppercase tracking-wider text-[10px] block">Octo & Nona-genarians</span>
            <strong className="text-3xl font-black text-amber-600 mt-1 block">{isLoading ? '...' : stats.octogenarians + stats.nonagenarians}</strong>
          </div>
          <div className="w-12 h-12 rounded-2xl bg-amber-50 flex items-center justify-center text-amber-600">
            <Award className="w-6 h-6" />
          </div>
        </div>

        <div className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm flex items-center justify-between">
          <div>
            <span className="text-slate-400 font-bold uppercase tracking-wider text-[10px] block">Submissions Validated</span>
            <strong className="text-3xl font-black text-emerald-600 mt-1 block">{isLoading ? '...' : stats.paid}</strong>
          </div>
          <div className="w-12 h-12 rounded-2xl bg-emerald-50 flex items-center justify-center text-emerald-600">
            <CheckCircle2 className="w-6 h-6" />
          </div>
        </div>
      </div>

      {/* Tabs Selector */}
      <div className="flex border-b border-slate-200">
        <button
          onClick={() => { setActiveTab('management'); setSearchTerm(''); }}
          className={cn(
            "py-3 px-6 font-bold text-sm tracking-wide border-b-2 transition-all cursor-pointer font-sans",
            activeTab === 'management'
              ? "border-[#ef4444] text-[#ef4444]"
              : "border-transparent text-slate-500 hover:text-slate-800"
          )}
        >
          Management
        </button>
        <button
          onClick={() => { setActiveTab('applicants'); setSearchTerm(''); }}
          className={cn(
            "py-3 px-6 font-bold text-sm tracking-wide border-b-2 transition-all cursor-pointer font-sans",
            activeTab === 'applicants'
              ? "border-[#ef4444] text-[#ef4444]"
              : "border-transparent text-slate-500 hover:text-slate-800"
          )}
        >
          Applicant Table
        </button>
      </div>

      {/* Main Table Card */}
      <div className="bg-white rounded-[2rem] border border-slate-200 overflow-hidden shadow-sm">
        {/* Filter Toolbar */}
        <div className="p-6 border-b border-slate-100 bg-slate-50/50 flex flex-col gap-4">
          <div className="flex flex-col sm:flex-row gap-3">
            {/* Search Input */}
            <div className="relative flex-1">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
              <input
                type="text"
                placeholder={activeTab === 'management' ? "Search candidates by name..." : "Search released/approved ID citizens by name..."}
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-11 pr-4 py-3 bg-white border border-slate-200 rounded-xl font-medium text-sm text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all font-sans"
              />
            </div>

            {/* Refresh Button */}
            <button
              onClick={fetchCitizens}
              className="p-3 bg-white border border-slate-200 text-slate-600 hover:text-slate-800 rounded-xl hover:shadow-md transition-all cursor-pointer flex items-center justify-center gap-2 font-medium text-xs font-sans"
              title="Refresh Registry"
            >
              <RefreshCw className="w-4 h-4" />
              <span>Sync Masterlist</span>
            </button>
          </div>

          <div className="flex flex-wrap gap-3">
            {/* Milestone Filter - only show in candidate management tab */}
            {activeTab === 'management' && (
              <div className="flex items-center gap-2 bg-white px-3 py-1.5 border border-slate-200 rounded-xl">
                <Filter className="w-3.5 h-3.5 text-slate-400" />
                <span className="text-xs font-bold text-slate-500 uppercase tracking-wider font-sans">Milestone:</span>
                <select
                  value={milestoneFilter}
                  onChange={(e) => setMilestoneFilter(e.target.value)}
                  className="bg-transparent border-none text-xs font-bold text-slate-800 focus:outline-none cursor-pointer font-sans"
                >
                  {MILESTONES.map((m) => (
                    <option key={m} value={m}>{m}</option>
                  ))}
                </select>
              </div>
            )}

            {/* Barangay Filter */}
            <div className="flex items-center gap-2 bg-white px-3 py-1.5 border border-slate-200 rounded-xl">
              <Filter className="w-3.5 h-3.5 text-slate-400" />
              <span className="text-xs font-bold text-slate-500 uppercase tracking-wider font-sans">Barangay:</span>
              <select
                value={barangayFilter}
                onChange={(e) => setBarangayFilter(e.target.value)}
                className="bg-transparent border-none text-xs font-bold text-slate-800 focus:outline-none cursor-pointer font-sans"
              >
                <option value="All">All Barangays</option>
                {BARANGAYS.map((b) => (
                  <option key={b} value={b}>{b}</option>
                ))}
              </select>
            </div>
          </div>
        </div>

        {/* Citizens List - Management Tab */}
        {activeTab === 'management' && (
          <div className="overflow-x-auto">
            {isLoading ? (
              <div className="py-24 text-center">
                <RefreshCw className="w-10 h-10 animate-spin text-indigo-600 mx-auto mb-4" />
                <p className="font-bold text-slate-500 text-xs uppercase tracking-widest font-sans">Loading candidates list...</p>
              </div>
            ) : filteredCitizens.length === 0 ? (
              <div className="py-24 text-center text-slate-400">
                <AlertCircle className="w-12 h-12 opacity-20 mx-auto mb-4" />
                <p className="font-bold text-slate-500 text-xs uppercase tracking-widest font-sans">No candidates found matching the filters</p>
                <p className="text-xs text-slate-400 mt-1 font-sans">Try resetting your search or filter inputs</p>
              </div>
            ) : (
              <table className="w-full text-left border-collapse min-w-[900px]">
                <thead>
                  <tr className="bg-slate-50 text-slate-400 font-bold text-[10px] uppercase tracking-wider border-b border-slate-100">
                    <th className="py-4 px-6 font-sans">Name & ID Details</th>
                    <th className="py-4 px-6 font-sans">Age & Birthdate</th>
                    <th className="py-4 px-6 font-sans">Location</th>
                    <th className="py-4 px-6 font-sans">Program Category</th>
                    <th className="py-4 px-6 text-center font-sans">Form Annex "A"</th>
                    <th className="py-4 px-6 text-center font-sans">National Validation Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredCitizens.map((c) => {
                    const milestone = getMilestoneCategory(c.age);
                    const status = payoutStatus[c.id] || 'Pending National Payout';
                    const hasAnnexA = submittedApplications[c.id];
                    return (
                      <tr key={c.id} className="hover:bg-slate-50/50 transition-colors">
                        {/* Name Column */}
                        <td className="py-4 px-6">
                          <div className="font-bold text-slate-900 font-sans">{c.last_name}, {c.first_name} {c.middle_name || ''}</div>
                          <div className="text-[10px] font-mono text-slate-400 mt-0.5">OSCA-ID: SJ-{c.id.toString().padStart(6, '0')}</div>
                        </td>

                        {/* Age & Birthdate */}
                        <td className="py-4 px-6">
                          <div className="flex items-center gap-1.5 font-bold text-slate-800 font-sans">
                            <Calendar className="w-3.5 h-3.5 text-slate-400" />
                            <span>{c.age} years old</span>
                          </div>
                          <div className="text-xs font-medium text-slate-400 mt-0.5 font-sans">
                            {c.birth_date ? new Date(c.birth_date).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' }) : 'No Birthdate'}
                          </div>
                        </td>

                        {/* Barangay */}
                        <td className="py-4 px-6">
                          <div className="flex items-center gap-1.5 font-medium text-slate-700 font-sans">
                            <MapPin className="w-3.5 h-3.5 text-slate-400" />
                            <span>{c.barangay}</span>
                          </div>
                          {c.contact_number && (
                            <div className="text-xs text-slate-400 flex items-center gap-1 mt-0.5 font-sans">
                              <Phone className="w-3 h-3" />
                              <span>{c.contact_number}</span>
                            </div>
                          )}
                        </td>

                        {/* Program Category */}
                        <td className="py-4 px-6">
                          <span className={cn(
                            "px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider inline-block font-sans",
                            c.age >= 100 ? "bg-indigo-50 text-indigo-700 border border-indigo-100" : "bg-amber-50 text-amber-700 border border-amber-100"
                          )}>
                            {milestone}
                          </span>
                        </td>

                        {/* Annex A submission status */}
                        <td className="py-4 px-6 text-center">
                          {hasAnnexA ? (
                            <button
                              onClick={() => handleApplyClick(c)}
                              className="px-2.5 py-1 bg-emerald-50 text-emerald-700 hover:bg-emerald-100 rounded-lg text-xs font-bold uppercase tracking-wider inline-flex items-center gap-1 border border-emerald-200 transition-colors cursor-pointer font-sans"
                            >
                              <CheckCircle2 className="w-3.5 h-3.5" />
                              <span>Submitted</span>
                            </button>
                          ) : (
                            <button
                              onClick={() => handleApplyClick(c)}
                              className="px-2.5 py-1 bg-slate-50 text-slate-500 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg text-xs font-bold uppercase tracking-wider inline-flex items-center gap-1 border border-slate-200 hover:border-indigo-200 transition-colors cursor-pointer font-sans"
                            >
                              <Plus className="w-3.5 h-3.5" />
                              <span>No Form</span>
                            </button>
                          )}
                        </td>

                        {/* Status and Action dropdown */}
                        <td className="py-4 px-6">
                          <div className="flex justify-center">
                            <select
                              value={status}
                              onChange={(e) => updateStatus(c.id, e.target.value)}
                              className={cn(
                                "px-3 py-1.5 rounded-xl text-xs font-bold border focus:outline-none cursor-pointer w-full max-w-[190px] font-sans",
                                status === 'Disbursed / Paid' && "bg-emerald-50 text-emerald-700 border-emerald-200",
                                status === 'Document Validation' && "bg-indigo-50 text-indigo-700 border-indigo-200",
                                status === 'Pending National Payout' && "bg-amber-50 text-amber-700 border-amber-200",
                                status === 'LGU Disapproved' && "bg-rose-50 text-rose-700 border-rose-200"
                              )}
                            >
                              <option value="Pending National Payout">⌛ Pending Payout</option>
                              <option value="Document Validation">📑 Document Validation</option>
                              <option value="Disbursed / Paid">✅ Disbursed / Paid</option>
                              <option value="LGU Disapproved">❌ Disapproved (Ineligible)</option>
                            </select>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            )}
          </div>
        )}

        {/* Citizens List - Applicant Table Tab */}
        {activeTab === 'applicants' && (
          <div className="overflow-x-auto">
            {isLoading ? (
              <div className="py-24 text-center">
                <RefreshCw className="w-10 h-10 animate-spin text-indigo-600 mx-auto mb-4" />
                <p className="font-bold text-slate-500 text-xs uppercase tracking-widest font-sans">Loading applicant masterlist...</p>
              </div>
            ) : filteredApplicants.length === 0 ? (
              <div className="py-24 text-center text-slate-400">
                <AlertCircle className="w-12 h-12 opacity-20 mx-auto mb-4" />
                <p className="font-bold text-slate-500 text-xs uppercase tracking-widest font-sans">No citizens with approved and released ID found</p>
                <p className="text-xs text-slate-400 mt-1 font-sans">Ensure citizens in the masterlist have their senior IDs issued & released.</p>
              </div>
            ) : (
              <table className="w-full text-left border-collapse min-w-[900px]">
                <thead>
                  <tr className="bg-slate-50 text-slate-400 font-bold text-[10px] uppercase tracking-wider border-b border-slate-100">
                    <th className="py-4 px-6 font-sans">Name & ID Details</th>
                    <th className="py-4 px-6 font-sans">Age & Birthdate</th>
                    <th className="py-4 px-6 font-sans">Location</th>
                    <th className="py-4 px-6 font-sans">ID Issuance Status</th>
                    <th className="py-4 px-6 font-sans">Centenarian Milestone Eligibility</th>
                    <th className="py-4 px-6 text-center font-sans">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredApplicants.map((c) => {
                    const isAgeEligible = c.age >= 80;
                    const milestone = getMilestoneCategory(c.age);
                    const hasAnnexA = submittedApplications[c.id];
                    return (
                      <tr key={c.id} className="hover:bg-slate-50/50 transition-colors">
                        {/* Name Column */}
                        <td className="py-4 px-6">
                          <div className="font-bold text-slate-900 font-sans">{c.last_name}, {c.first_name} {c.middle_name || ''}</div>
                          <div className="text-[10px] font-mono text-slate-400 mt-0.5">SCID: {c.scid_number || 'N/A'} | OSCA-ID: SJ-{c.id.toString().padStart(6, '0')}</div>
                        </td>

                        {/* Age & Birthdate */}
                        <td className="py-4 px-6">
                          <div className="flex items-center gap-1.5 font-bold text-slate-800 font-sans">
                            <Calendar className="w-3.5 h-3.5 text-slate-400" />
                            <span>{c.age} years old</span>
                          </div>
                          <div className="text-xs font-medium text-slate-400 mt-0.5 font-sans">
                            {c.birth_date ? new Date(c.birth_date).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' }) : 'No Birthdate'}
                          </div>
                        </td>

                        {/* Barangay */}
                        <td className="py-4 px-6">
                          <div className="flex items-center gap-1.5 font-medium text-slate-700 font-sans">
                            <MapPin className="w-3.5 h-3.5 text-slate-400" />
                            <span>{c.barangay}</span>
                          </div>
                          {c.contact_number && (
                            <div className="text-xs text-slate-400 flex items-center gap-1 mt-0.5 font-sans">
                              <Phone className="w-3 h-3" />
                              <span>{c.contact_number}</span>
                            </div>
                          )}
                        </td>

                        {/* ID Issuance Status (Always Released or Approved based on filter) */}
                        <td className="py-4 px-6">
                          <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider inline-block bg-indigo-50 text-indigo-700 border border-indigo-100 font-sans">
                            ID {c.id_status || 'Released'}
                          </span>
                        </td>

                        {/* Centenarian Milestone Eligibility */}
                        <td className="py-4 px-6">
                          {isAgeEligible ? (
                            <div className="space-y-1">
                              <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider inline-block bg-emerald-50 text-emerald-700 border border-emerald-100 font-sans">
                                Eligible ({milestone})
                              </span>
                              <div className="text-[10px] font-semibold text-slate-400 font-sans">Qualifying milestone age reached</div>
                            </div>
                          ) : (
                            <div className="space-y-1">
                              <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider inline-block bg-slate-100 text-slate-500 border border-slate-200 font-sans">
                                Ineligible
                              </span>
                              <div className="text-[10px] font-semibold text-slate-400 font-sans">Under Age 80</div>
                            </div>
                          )}
                        </td>

                        {/* Actions */}
                        <td className="py-4 px-6 text-center">
                          {hasAnnexA ? (
                            <button
                              onClick={() => handleApplyClick(c)}
                              className="px-4 py-1.5 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 rounded-xl text-xs font-bold transition-all cursor-pointer font-sans shadow-sm border border-indigo-200 flex items-center gap-1 mx-auto"
                            >
                              <ClipboardList className="w-3.5 h-3.5" />
                              <span>Edit Application</span>
                            </button>
                          ) : (
                            <button
                              onClick={() => handleApplyClick(c)}
                              className="px-4 py-1.5 bg-emerald-500 hover:bg-emerald-600 text-white rounded-xl text-xs font-bold transition-all cursor-pointer font-sans shadow-md flex items-center gap-1 mx-auto"
                            >
                              <Plus className="w-3.5 h-3.5" />
                              <span>Apply</span>
                            </button>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            )}
          </div>
        )}

        {/* Footer info counts */}
        <div className="p-6 border-t border-slate-100 bg-slate-50/50 flex flex-col sm:flex-row justify-between items-center gap-4 text-xs font-semibold text-slate-500">
          <div>
            {activeTab === 'management' ? (
              <span>Showing <strong className="text-slate-800">{filteredCitizens.length}</strong> of <strong className="text-slate-800">{citizens.length}</strong> candidates</span>
            ) : (
              <span>Showing <strong className="text-slate-800">{filteredApplicants.length}</strong> of <strong className="text-slate-800">{allMasterlist.filter(item => ['released', 'approved'].includes((item.id_status || '').toLowerCase())).length}</strong> approved/released senior citizens</span>
            )}
          </div>
          <div className="flex gap-4">
            <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-full bg-amber-500" /> Octogenarians: {citizens.filter(c => c.age >= 80 && c.age < 90).length}</span>
            <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-full bg-orange-500" /> Nonagenarians: {citizens.filter(c => c.age >= 90 && c.age < 100).length}</span>
            <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-full bg-indigo-500" /> Centenarians: {citizens.filter(c => c.age >= 100).length}</span>
          </div>
        </div>
      </div>

      {/* Official NCSC Application Form Modal */}
      {isFormOpen && formData && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 overflow-y-auto bg-slate-900/60 backdrop-blur-sm">
          <div className="relative w-full max-w-5xl bg-white rounded-[2rem] shadow-2xl overflow-hidden flex flex-col my-8 max-h-[92vh] border border-slate-100">
            
            {/* Header banner */}
            <div className="p-6 bg-gradient-to-r from-slate-900 to-indigo-950 text-white flex items-center justify-between border-b border-slate-800 shrink-0">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-white/10 flex items-center justify-center text-indigo-400">
                  <ClipboardList className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-lg font-bold font-sans">NCSC National Registry System</h3>
                  <p className="text-[10px] text-slate-400 uppercase tracking-wider font-sans font-bold">RA 11982 Expanded Centenarians Act</p>
                </div>
              </div>
              <button 
                onClick={() => { setIsFormOpen(false); setSelectedCitizenForForm(null); setFormData(null); }}
                className="w-10 h-10 rounded-xl bg-white/5 hover:bg-white/15 text-slate-300 hover:text-white flex items-center justify-center transition-all cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Step progress bar */}
            <div className="bg-slate-905 bg-[#0f172a] px-8 py-4 flex flex-col sm:flex-row items-center justify-between gap-4 border-t border-slate-800 shrink-0 text-white select-none shadow-md">
              <div className="flex flex-wrap items-center gap-4 sm:gap-6 text-xs font-sans font-extrabold tracking-wide">
                <button
                  type="button"
                  onClick={() => setFormStep(1)}
                  className={cn(
                    "flex items-center gap-2.5 pb-1 border-b-2 transition-all cursor-pointer",
                    formStep === 1 ? "border-indigo-500 text-indigo-300 font-black" : "border-transparent text-slate-400 hover:text-slate-200 font-medium"
                  )}
                >
                  <span className={cn("w-6 h-6 rounded-full flex items-center justify-center text-xs font-mono font-black", formStep === 1 ? "bg-indigo-600 text-white shadow-sm ring-2 ring-indigo-500/20" : "bg-slate-800 text-slate-400")}>1</span>
                  Applicant Profile & Milestone Info
                </button>
                <div className="hidden sm:block h-5 w-[1px] bg-slate-800" />
                <button
                  type="button"
                  onClick={(e) => {
                    const form = document.getElementById('expanded-centenarian-form') as HTMLFormElement | null;
                    if (form && formStep === 1) {
                      if (form.reportValidity()) {
                        setFormStep(2);
                        form.scrollTo({ top: 0, behavior: 'smooth' });
                      }
                    } else {
                      setFormStep(2);
                    }
                  }}
                  className={cn(
                    "flex items-center gap-2.5 pb-1 border-b-2 transition-all cursor-pointer",
                    formStep === 2 ? "border-indigo-500 text-indigo-300 font-black" : "border-transparent text-slate-400 hover:text-slate-200 font-medium"
                  )}
                >
                  <span className={cn("w-6 h-6 rounded-full flex items-center justify-center text-xs font-mono font-black", formStep === 2 ? "bg-indigo-600 text-white shadow-sm ring-2 ring-indigo-500/20" : "bg-slate-800 text-slate-400")}>2</span>
                  Uploads & Certification
                </button>
              </div>
              <div className="text-[10px] text-indigo-300 font-mono font-bold uppercase tracking-widest bg-indigo-950/80 px-3 py-1.5 rounded-xl border border-indigo-900/60 shadow-inner shrink-0">
                Page {formStep} of 2
              </div>
            </div>

            {/* Scrollable Form Body */}
            <form id="expanded-centenarian-form" onSubmit={handleFormSubmit} className="overflow-y-auto flex-1 p-8 md:p-12 space-y-8 bg-slate-50/30">
              
              {formStep === 1 && (
                <>
                  {/* Paper Application Header Mimic */}
                  <div className="bg-white p-8 rounded-3xl border border-slate-200 shadow-sm space-y-6 relative overflow-hidden">
                <div className="absolute top-0 left-0 right-0 h-1.5 bg-gradient-to-r from-[#ef4444] via-blue-600 to-indigo-600" />
                <span className="absolute top-4 right-6 text-[10px] font-bold text-slate-400 font-sans tracking-widest uppercase">Annex "A"</span>
                
                {/* Official NCSC Header Styling */}
                <div className="text-center space-y-1 pb-4 border-b border-slate-100">
                  <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest font-sans">Republic of the Philippines</p>
                  <p className="text-xs font-extrabold text-slate-800 uppercase tracking-wider font-sans">Office of the President</p>
                  <h4 className="text-sm font-black text-indigo-900 tracking-wide font-sans">NATIONAL COMMISSION OF SENIOR CITIZENS</h4>
                  <p className="text-[9px] text-slate-400 font-medium font-sans">4th Floor, AAP Tower, 683 Aurora Blvd, Mariana, 1117 Quezon City, Philippines</p>
                  <p className="text-[9px] text-blue-600 font-bold hover:underline font-mono">www.ncsc.gov.ph</p>
                </div>

                <div className="text-center space-y-1 py-2">
                  <h3 className="text-xl font-black text-slate-900 font-sans tracking-wide">APPLICATION FORM</h3>
                  <p className="text-[11px] font-extrabold text-indigo-950 uppercase tracking-widest font-sans">OCTOGENARIAN, NONAGENARIAN AND CENTENARIAN BENEFIT PROGRAM</p>
                  <p className="text-xs text-slate-600 max-w-2xl mx-auto pt-1 font-sans">
                    <strong>PURPOSE:</strong> To claim the benefits under Republic Act (R.A.) No. 11982.
                  </p>
                </div>

                {/* Milestone age selection blocks */}
                <div className="bg-indigo-50/20 p-6 rounded-2xl border border-indigo-100/60">
                  <div className="flex items-center justify-between mb-3">
                    <span className="text-[10px] font-black text-indigo-900/60 uppercase tracking-wider block font-sans">Applicant Milestone Age (Automated based on Current Age)</span>
                    <span className="bg-indigo-100 text-indigo-700 text-[9px] font-bold px-2 py-0.5 rounded-full uppercase tracking-wider font-sans flex items-center gap-1">
                      <Sparkles className="w-2.5 h-2.5 animate-pulse" />
                      Auto-Calculated
                    </span>
                  </div>
                  <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
                    {[
                      { age: 80, prize: "₱10,000.00", label: "Octogenarian" },
                      { age: 85, prize: "₱10,000.00", label: "Octo-Milestone" },
                      { age: 90, prize: "₱10,000.00", label: "Nonagenarian" },
                      { age: 95, prize: "₱10,000.00", label: "Nona-Milestone" },
                      { age: 100, prize: "₱100,000.00", label: "Centenarian" }
                    ].map(item => {
                      const active = formData.milestone_age === item.age;
                      return (
                        <div
                          key={item.age}
                          className={cn(
                            "p-3 rounded-xl border text-center transition-all flex flex-col items-center justify-between min-h-[105px] font-sans relative",
                            active 
                              ? "bg-gradient-to-b from-indigo-50 to-white border-indigo-500 text-indigo-950 ring-2 ring-indigo-500/10 shadow-sm scale-[1.02]" 
                              : "bg-white border-slate-100 opacity-60 text-slate-400"
                          )}
                        >
                          {active && (
                            <span className="absolute top-1.5 right-1.5 w-4 h-4 rounded-full bg-indigo-600 flex items-center justify-center text-white" title="Active Milestone">
                              <Check className="w-2.5 h-2.5" />
                            </span>
                          )}
                          <strong className="text-lg font-black">{item.age}</strong>
                          <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500">{item.label}</span>
                          <span className={cn(
                            "text-[10px] font-bold px-1.5 py-0.5 rounded-md mt-1.5",
                            active ? "bg-indigo-100 text-indigo-700" : "bg-slate-100 text-slate-600"
                          )}>{item.prize}</span>
                        </div>
                      );
                    })}
                  </div>
                  <p className="text-[10px] font-bold text-slate-400 mt-3 font-sans text-right">The cash gift milestone is automatically determined by the applicant's current age ({formData.age} years old).</p>
                </div>
              </div>

              {/* SECTION A: PERSONAL INFORMATION */}
              <div className="bg-white p-8 rounded-3xl border border-slate-200 shadow-sm space-y-6">
                <div className="flex items-center gap-2 pb-4 border-b border-slate-100">
                  <span className="w-7 h-7 rounded-lg bg-indigo-50 text-indigo-600 font-black text-sm flex items-center justify-center font-mono">A</span>
                  <h4 className="text-sm font-black text-slate-900 uppercase tracking-widest font-sans">Personal Information</h4>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-wider block mb-1 font-sans">NCSC Registration Reference Number (RRN) (Optional)</label>
                    <input
                      type="text"
                      placeholder="e.g. RRN-2026-XXXXX"
                      value={formData.rrn || ''}
                      onChange={e => setFormData({ ...formData, rrn: e.target.value })}
                      className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl font-semibold text-sm text-slate-800 outline-none focus:ring-1 focus:ring-indigo-500 focus:border-indigo-500 font-sans"
                    />
                  </div>
                  <div>
                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-wider block mb-1 font-sans">OSCA ID Number</label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. 12-3456-7890"
                      value={formData.osca_id_number || ''}
                      onChange={e => setFormData({ ...formData, osca_id_number: e.target.value })}
                      className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl font-semibold text-sm text-slate-800 outline-none focus:ring-1 focus:ring-indigo-500 focus:border-indigo-500 font-sans"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div>
                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-wider block mb-1 font-sans">A.1 Last Name</label>
                    <input
                      type="text"
                      required
                      value={formData.last_name}
                      onChange={e => setFormData({ ...formData, last_name: e.target.value })}
                      className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl font-semibold text-sm text-slate-800 outline-none focus:ring-1 focus:ring-indigo-500 focus:border-indigo-500 font-sans"
                    />
                  </div>
                  <div>
                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-wider block mb-1 font-sans">A.2 Given Name</label>
                    <input
                      type="text"
                      required
                      value={formData.first_name}
                      onChange={e => setFormData({ ...formData, first_name: e.target.value })}
                      className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl font-semibold text-sm text-slate-800 outline-none focus:ring-1 focus:ring-indigo-500 focus:border-indigo-500 font-sans"
                    />
                  </div>
                  <div>
                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-wider block mb-1 font-sans">A.3 Middle Name</label>
                    <input
                      type="text"
                      value={formData.middle_name || ''}
                      onChange={e => setFormData({ ...formData, middle_name: e.target.value })}
                      className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl font-semibold text-sm text-slate-800 outline-none focus:ring-1 focus:ring-indigo-500 focus:border-indigo-500 font-sans"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 md:grid-cols-5 gap-4">
                  <div className="sm:col-span-2">
                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-wider block mb-1 font-sans">A.4 Date of Birth</label>
                    <input
                      type="date"
                      required
                      value={formData.birth_date}
                      onChange={e => setFormData({ ...formData, birth_date: e.target.value })}
                      className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl font-semibold text-sm text-slate-800 outline-none focus:ring-1 focus:ring-indigo-500 focus:border-indigo-500 font-sans"
                    />
                  </div>
                  <div>
                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-wider block mb-1 font-sans">A.5 Age</label>
                    <input
                      type="number"
                      required
                      value={formData.age}
                      onChange={e => {
                        const newAge = Number(e.target.value);
                        let mAge = 80;
                        if (newAge >= 100) mAge = 100;
                        else if (newAge >= 95) mAge = 95;
                        else if (newAge >= 90) mAge = 90;
                        else if (newAge >= 85) mAge = 85;
                        else mAge = 80;
                        setFormData({
                          ...formData,
                          age: newAge,
                          milestone_age: mAge
                        });
                      }}
                      className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl font-semibold text-sm text-slate-800 outline-none focus:ring-1 focus:ring-indigo-500 focus:border-indigo-500 font-sans"
                    />
                  </div>
                  <div>
                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-wider block mb-1 font-sans">A.8 Sex</label>
                    <select
                      value={formData.sex}
                      onChange={e => setFormData({ ...formData, sex: e.target.value as any })}
                      className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl font-semibold text-sm text-slate-800 outline-none focus:ring-1 focus:ring-indigo-500 focus:border-indigo-500 cursor-pointer font-sans"
                    >
                      <option value="Male">Male</option>
                      <option value="Female">Female</option>
                    </select>
                  </div>
                  <div>
                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-wider block mb-1 font-sans">A.9 Civil Status</label>
                    <select
                      value={formData.civil_status}
                      onChange={e => setFormData({ ...formData, civil_status: e.target.value })}
                      className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl font-semibold text-sm text-slate-800 outline-none focus:ring-1 focus:ring-indigo-500 focus:border-indigo-500 cursor-pointer font-sans"
                    >
                      <option value="Single">Single</option>
                      <option value="Married">Married</option>
                      <option value="Widowed">Widowed</option>
                      <option value="Separated">Separated</option>
                      <option value="Others">Others</option>
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 border-t border-slate-100 pt-5">
                  <div>
                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-wider block mb-1 font-sans">A.10 Citizenship</label>
                    <select
                      value={formData.citizenship}
                      onChange={e => setFormData({ ...formData, citizenship: e.target.value })}
                      className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl font-semibold text-sm text-slate-800 outline-none focus:ring-1 focus:ring-indigo-500 focus:border-indigo-500 cursor-pointer font-sans"
                    >
                      <option value="Filipino">Filipino</option>
                      <option value="Dual citizen">Dual citizen (Specify below)</option>
                    </select>
                  </div>
                  {formData.citizenship !== 'Filipino' && (
                    <div>
                      <label className="text-[10px] font-black text-slate-400 uppercase tracking-wider block mb-1 font-sans">Dual Citizenship Details</label>
                      <input
                        type="text"
                        placeholder="Please specify country/details"
                        value={formData.dual_citizenship_details || ''}
                        onChange={e => setFormData({ ...formData, dual_citizenship_details: e.target.value })}
                        className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl font-semibold text-sm text-slate-800 outline-none focus:ring-1 focus:ring-indigo-500 focus:border-indigo-500 font-sans"
                      />
                    </div>
                  )}
                </div>

                {/* Residential Address Details */}
                <div className="space-y-4 pt-4 border-t border-slate-100">
                  <h5 className="text-xs font-bold text-slate-700 uppercase tracking-wider font-sans">A.6 Residential Address / Address Abroad</h5>
                  <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-6 gap-3">
                    <div>
                      <label className="text-[9px] font-bold text-slate-400 uppercase block mb-1 font-sans">House Number</label>
                      <input
                        type="text"
                        value={formData.res_house_num || ''}
                        onChange={e => setFormData({ ...formData, res_house_num: e.target.value })}
                        className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl font-semibold text-xs text-slate-800 outline-none focus:ring-1 focus:ring-indigo-500 font-sans"
                      />
                    </div>
                    <div className="sm:col-span-2">
                      <label className="text-[9px] font-bold text-slate-400 uppercase block mb-1 font-sans">Street</label>
                      <input
                        type="text"
                        placeholder="Street / Subd"
                        value={formData.res_street || ''}
                        onChange={e => setFormData({ ...formData, res_street: e.target.value })}
                        className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl font-semibold text-xs text-slate-800 outline-none focus:ring-1 focus:ring-indigo-500 font-sans"
                      />
                    </div>
                    <div>
                      <label className="text-[9px] font-bold text-slate-400 uppercase block mb-1 font-sans">Barangay</label>
                      <input
                        type="text"
                        required
                        value={formData.res_barangay}
                        onChange={e => setFormData({ ...formData, res_barangay: e.target.value })}
                        className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl font-semibold text-xs text-slate-800 outline-none focus:ring-1 focus:ring-indigo-500 font-sans"
                      />
                    </div>
                    <div>
                      <label className="text-[9px] font-bold text-slate-400 uppercase block mb-1 font-sans">City / Municipality</label>
                      <input
                        type="text"
                        required
                        value={formData.res_city}
                        onChange={e => setFormData({ ...formData, res_city: e.target.value })}
                        className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl font-semibold text-xs text-slate-800 outline-none focus:ring-1 focus:ring-indigo-500 font-sans"
                      />
                    </div>
                    <div>
                      <label className="text-[9px] font-bold text-slate-400 uppercase block mb-1 font-sans">Province / Zip Code</label>
                      <input
                        type="text"
                        required
                        value={`${formData.res_province}, ${formData.res_zip || ''}`}
                        onChange={e => {
                          const parts = e.target.value.split(',');
                          setFormData({ 
                            ...formData, 
                            res_province: parts[0] || 'Metro Manila', 
                            res_zip: parts[1]?.trim() || '1500' 
                          });
                        }}
                        className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl font-semibold text-xs text-slate-800 outline-none focus:ring-1 focus:ring-indigo-500 font-sans"
                      />
                    </div>
                  </div>
                </div>

                {/* Permanent Address Details */}
                <div className="space-y-4 pt-4 border-t border-slate-100">
                  <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-2">
                    <h5 className="text-xs font-bold text-slate-700 uppercase tracking-wider font-sans">A.7 Permanent Address in the Philippines</h5>
                    <button
                      type="button"
                      onClick={() => {
                        setFormData({
                          ...formData,
                          perm_house_num: formData.res_house_num,
                          perm_street: formData.res_street,
                          perm_barangay: formData.res_barangay,
                          perm_city: formData.res_city,
                          perm_province: formData.res_province,
                          perm_zip: formData.res_zip
                        });
                        toast.success("Copied residential address");
                      }}
                      className="px-3 py-1 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 text-xs font-bold rounded-lg transition-colors cursor-pointer inline-flex items-center gap-1 font-sans self-start"
                    >
                      <span>Same as Residential</span>
                    </button>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-6 gap-3">
                    <div>
                      <label className="text-[9px] font-bold text-slate-400 uppercase block mb-1 font-sans">House Number</label>
                      <input
                        type="text"
                        value={formData.perm_house_num || ''}
                        onChange={e => setFormData({ ...formData, perm_house_num: e.target.value })}
                        className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl font-semibold text-xs text-slate-800 outline-none focus:ring-1 focus:ring-indigo-500 font-sans"
                      />
                    </div>
                    <div className="sm:col-span-2">
                      <label className="text-[9px] font-bold text-slate-400 uppercase block mb-1 font-sans">Street</label>
                      <input
                        type="text"
                        placeholder="Street / Subd"
                        value={formData.perm_street || ''}
                        onChange={e => setFormData({ ...formData, perm_street: e.target.value })}
                        className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl font-semibold text-xs text-slate-800 outline-none focus:ring-1 focus:ring-indigo-500 font-sans"
                      />
                    </div>
                    <div>
                      <label className="text-[9px] font-bold text-slate-400 uppercase block mb-1 font-sans">Barangay</label>
                      <input
                        type="text"
                        value={formData.perm_barangay || ''}
                        onChange={e => setFormData({ ...formData, perm_barangay: e.target.value })}
                        className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl font-semibold text-xs text-slate-800 outline-none focus:ring-1 focus:ring-indigo-500 font-sans"
                      />
                    </div>
                    <div>
                      <label className="text-[9px] font-bold text-slate-400 uppercase block mb-1 font-sans">City / Municipality</label>
                      <input
                        type="text"
                        value={formData.perm_city || ''}
                        onChange={e => setFormData({ ...formData, perm_city: e.target.value })}
                        className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl font-semibold text-xs text-slate-800 outline-none focus:ring-1 focus:ring-indigo-500 font-sans"
                      />
                    </div>
                    <div>
                      <label className="text-[9px] font-bold text-slate-400 uppercase block mb-1 font-sans">Province / Zip Code</label>
                      <input
                        type="text"
                        value={`${formData.perm_province || ''}, ${formData.perm_zip || ''}`}
                        onChange={e => {
                          const parts = e.target.value.split(',');
                          setFormData({ 
                            ...formData, 
                            perm_province: parts[0] || 'Metro Manila', 
                            perm_zip: parts[1]?.trim() || '1500' 
                          });
                        }}
                        className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl font-semibold text-xs text-slate-800 outline-none focus:ring-1 focus:ring-indigo-500 font-sans"
                      />
                    </div>
                  </div>
                </div>
              </div>

              {/* SECTION B: FAMILY INFORMATION & SECTION C: CONTACTS */}
              <div className="bg-white p-8 rounded-3xl border border-slate-200 shadow-sm space-y-6">
                <div className="flex items-center gap-2 pb-4 border-b border-slate-100">
                  <span className="w-7 h-7 rounded-lg bg-indigo-50 text-indigo-600 font-black text-sm flex items-center justify-center font-mono">B</span>
                  <h4 className="text-sm font-black text-slate-900 uppercase tracking-widest font-sans">Family & Contact Information</h4>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-wider block mb-1 font-sans">B.1 Name of Spouse (Last Name, First Name, Middle Name)</label>
                    <input
                      type="text"
                      placeholder="Enter spouse's name if applicable"
                      value={formData.spouse_name || ''}
                      onChange={e => setFormData({ ...formData, spouse_name: e.target.value })}
                      className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl font-semibold text-sm text-slate-800 outline-none focus:ring-1 focus:ring-indigo-500 font-sans"
                    />
                  </div>
                  <div>
                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-wider block mb-1 font-sans">B.2 Citizenship of Spouse</label>
                    <input
                      type="text"
                      value={formData.spouse_citizenship || ''}
                      onChange={e => setFormData({ ...formData, spouse_citizenship: e.target.value })}
                      className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl font-semibold text-sm text-slate-800 outline-none focus:ring-1 focus:ring-indigo-500 font-sans"
                    />
                  </div>
                </div>

                {/* B.3 Name of Children list */}
                <div className="space-y-3 pt-2">
                  <h5 className="text-xs font-bold text-slate-700 uppercase tracking-wider font-sans">B.3 Name of Children (List names)</h5>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    {formData.children.map((child, index) => (
                      <div key={index} className="relative">
                        <span className="absolute left-3 top-1/2 -translate-y-1/2 text-[10px] font-bold text-slate-400 font-mono">#{index + 1}</span>
                        <input
                          type="text"
                          placeholder="Last, First, Middle Name"
                          value={child}
                          onChange={e => {
                            const updatedChildren = [...formData.children];
                            updatedChildren[index] = e.target.value;
                            setFormData({ ...formData, children: updatedChildren });
                          }}
                          className="w-full pl-8 pr-3 py-2 bg-slate-50 border border-slate-200 rounded-xl font-semibold text-xs text-slate-800 outline-none focus:ring-1 focus:ring-indigo-500 font-sans"
                        />
                      </div>
                    ))}
                  </div>
                  <button
                    type="button"
                    onClick={() => setFormData({ ...formData, children: [...formData.children, ''] })}
                    className="px-3 py-1 bg-slate-100 hover:bg-slate-200 text-slate-600 text-xs font-bold rounded-lg transition-colors cursor-pointer inline-flex items-center gap-1 font-sans"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Add Child Input</span>
                  </button>
                </div>

                {/* B.4 Authorized Representatives */}
                <div className="space-y-3 pt-4 border-t border-slate-100">
                  <h5 className="text-xs font-bold text-slate-700 uppercase tracking-wider font-sans">B.4 Authorized Representatives</h5>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    {formData.representatives.map((rep, index) => (
                      <div key={index} className="grid grid-cols-2 gap-2 bg-slate-50/50 p-3 rounded-xl border border-slate-100">
                        <div>
                          <label className="text-[9px] font-bold text-slate-400 block mb-1 font-sans">Representative Name</label>
                          <input
                            type="text"
                            placeholder="Full Name"
                            value={rep.name}
                            onChange={e => {
                              const updatedReps = [...formData.representatives];
                              updatedReps[index] = { ...updatedReps[index], name: e.target.value };
                              setFormData({ ...formData, representatives: updatedReps });
                            }}
                            className="w-full px-3 py-1.5 bg-white border border-slate-200 rounded-lg font-semibold text-xs text-slate-800 outline-none focus:ring-1 focus:ring-indigo-500 font-sans"
                          />
                        </div>
                        <div>
                          <label className="text-[9px] font-bold text-slate-400 block mb-1 font-sans">Relationship</label>
                          <input
                            type="text"
                            placeholder="e.g. Son, Daughter"
                            value={rep.relationship}
                            onChange={e => {
                              const updatedReps = [...formData.representatives];
                              updatedReps[index] = { ...updatedReps[index], relationship: e.target.value };
                              setFormData({ ...formData, representatives: updatedReps });
                            }}
                            className="w-full px-3 py-1.5 bg-white border border-slate-200 rounded-lg font-semibold text-xs text-slate-800 outline-none focus:ring-1 focus:ring-indigo-500 font-sans"
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* SECTION C: CONTACTS */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-4 border-t border-slate-100">
                  <div>
                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-wider block mb-1 font-sans">C.1 Contact Number (Telephone / Mobile)</label>
                    <input
                      type="text"
                      placeholder="e.g. 0917-XXX-XXXX"
                      value={formData.phone || ''}
                      onChange={e => setFormData({ ...formData, phone: e.target.value })}
                      className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl font-semibold text-sm text-slate-800 outline-none focus:ring-1 focus:ring-indigo-500 font-sans"
                    />
                  </div>
                  <div>
                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-wider block mb-1 font-sans">C.2 Email Address (Optional)</label>
                    <input
                      type="email"
                      placeholder="e.g. citizen@email.com"
                      value={formData.email || ''}
                      onChange={e => setFormData({ ...formData, email: e.target.value })}
                      className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl font-semibold text-sm text-slate-800 outline-none focus:ring-1 focus:ring-indigo-500 font-sans"
                    />
                  </div>
                </div>
              </div>

              {/* SECTION D: DESIGNATED BENEFICIARY */}
              <div className="bg-white p-8 rounded-3xl border border-slate-200 shadow-sm space-y-6">
                <div className="flex items-center gap-2 pb-4 border-b border-slate-100">
                  <span className="w-7 h-7 rounded-lg bg-indigo-50 text-indigo-600 font-black text-sm flex items-center justify-center font-mono">D</span>
                  <h4 className="text-sm font-black text-slate-900 uppercase tracking-widest font-sans">Designated Beneficiary</h4>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="bg-slate-50/50 p-4 rounded-2xl border border-slate-100 space-y-3">
                    <span className="text-[10px] font-black text-slate-400 uppercase tracking-wider block font-sans">D.1 Primary Beneficiary</span>
                    <div>
                      <label className="text-[9px] font-bold text-slate-400 block mb-1 font-sans">Full Name</label>
                      <input
                        type="text"
                        placeholder="Primary Beneficiary's Name"
                        value={formData.primary_beneficiary || ''}
                        onChange={e => setFormData({ ...formData, primary_beneficiary: e.target.value })}
                        className="w-full px-3 py-2 bg-white border border-slate-200 rounded-xl font-semibold text-xs text-slate-800 outline-none focus:ring-1 focus:ring-indigo-500 font-sans"
                      />
                    </div>
                    <div>
                      <label className="text-[9px] font-bold text-slate-400 block mb-1 font-sans">Relationship</label>
                      <input
                        type="text"
                        placeholder="e.g. Daughter, Spouse"
                        value={formData.primary_relationship || ''}
                        onChange={e => setFormData({ ...formData, primary_relationship: e.target.value })}
                        className="w-full px-3 py-2 bg-white border border-slate-200 rounded-xl font-semibold text-xs text-slate-800 outline-none focus:ring-1 focus:ring-indigo-500 font-sans"
                      />
                    </div>
                  </div>

                  <div className="bg-slate-50/50 p-4 rounded-2xl border border-slate-100 space-y-3">
                    <span className="text-[10px] font-black text-slate-400 uppercase tracking-wider block font-sans">D.2 Contingent Beneficiary</span>
                    <div>
                      <label className="text-[9px] font-bold text-slate-400 block mb-1 font-sans">Full Name</label>
                      <input
                        type="text"
                        placeholder="Contingent Beneficiary's Name"
                        value={formData.contingent_beneficiary || ''}
                        onChange={e => setFormData({ ...formData, contingent_beneficiary: e.target.value })}
                        className="w-full px-3 py-2 bg-white border border-slate-200 rounded-xl font-semibold text-xs text-slate-800 outline-none focus:ring-1 focus:ring-indigo-500 font-sans"
                      />
                    </div>
                    <div>
                      <label className="text-[9px] font-bold text-slate-400 block mb-1 font-sans">Relationship</label>
                      <input
                        type="text"
                        placeholder="e.g. Grandson, Nephew"
                        value={formData.contingent_relationship || ''}
                        onChange={e => setFormData({ ...formData, contingent_relationship: e.target.value })}
                        className="w-full px-3 py-2 bg-white border border-slate-200 rounded-xl font-semibold text-xs text-slate-800 outline-none focus:ring-1 focus:ring-indigo-500 font-sans"
                      />
                    </div>
                  </div>
                </div>
              </div>

              {/* SECTION E: UTILIZATION OF CASH GIFTS */}
              <div className="bg-white p-8 rounded-3xl border border-slate-200 shadow-sm space-y-6">
                <div className="flex items-center gap-2 pb-4 border-b border-slate-100">
                  <span className="w-7 h-7 rounded-lg bg-indigo-50 text-indigo-600 font-black text-sm flex items-center justify-center font-mono">E</span>
                  <h4 className="text-sm font-black text-slate-900 uppercase tracking-widest font-sans">Utilization of Cash Gifts</h4>
                </div>

                <div className="bg-slate-50/50 p-6 rounded-2xl border border-slate-200/60 space-y-4">
                  <span className="text-[10px] font-black text-slate-400 uppercase tracking-wider block font-sans">How will the milestone cash gift be utilized? (Kindly check all that apply)</span>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <label className="flex items-center gap-3 bg-white p-4 rounded-xl border border-slate-200/60 cursor-pointer hover:bg-slate-50/50 transition-colors">
                      <input
                        type="checkbox"
                        checked={formData.utilization_food}
                        onChange={e => setFormData({ ...formData, utilization_food: e.target.checked })}
                        className="w-4 h-4 text-indigo-600 border-slate-300 rounded focus:ring-indigo-500 cursor-pointer"
                      />
                      <span className="text-xs font-semibold text-slate-800 font-sans">Food / Nutritional Supplies</span>
                    </label>

                    <label className="flex items-center gap-3 bg-white p-4 rounded-xl border border-slate-200/60 cursor-pointer hover:bg-slate-50/50 transition-colors">
                      <input
                        type="checkbox"
                        checked={formData.utilization_med_checkup}
                        onChange={e => setFormData({ ...formData, utilization_med_checkup: e.target.checked })}
                        className="w-4 h-4 text-indigo-600 border-slate-300 rounded focus:ring-indigo-500 cursor-pointer"
                      />
                      <span className="text-xs font-semibold text-slate-800 font-sans">Medical Check-up / Hospitalization</span>
                    </label>

                    <label className="flex items-center gap-3 bg-white p-4 rounded-xl border border-slate-200/60 cursor-pointer hover:bg-slate-50/50 transition-colors">
                      <input
                        type="checkbox"
                        checked={formData.utilization_medicines}
                        onChange={e => setFormData({ ...formData, utilization_medicines: e.target.checked })}
                        className="w-4 h-4 text-indigo-600 border-slate-300 rounded focus:ring-indigo-500 cursor-pointer"
                      />
                      <span className="text-xs font-semibold text-slate-800 font-sans">Medicines / Vitamins</span>
                    </label>

                    <label className="flex items-center gap-3 bg-white p-4 rounded-xl border border-slate-200/60 cursor-pointer hover:bg-slate-50/50 transition-colors">
                      <input
                        type="checkbox"
                        checked={formData.utilization_livelihood}
                        onChange={e => setFormData({ ...formData, utilization_livelihood: e.target.checked })}
                        className="w-4 h-4 text-indigo-600 border-slate-300 rounded focus:ring-indigo-500 cursor-pointer"
                      />
                      <span className="text-xs font-semibold text-slate-800 font-sans">Livelihood & Entrepreneurial Activities</span>
                    </label>

                    <label className="flex items-center gap-3 bg-white p-4 rounded-xl border border-slate-200/60 cursor-pointer hover:bg-slate-50/50 transition-colors sm:col-span-2">
                      <input
                        type="checkbox"
                        checked={formData.utilization_others}
                        onChange={e => setFormData({ ...formData, utilization_others: e.target.checked })}
                        className="w-4 h-4 text-indigo-600 border-slate-300 rounded focus:ring-indigo-500 cursor-pointer"
                      />
                      <span className="text-xs font-semibold text-slate-800 font-sans">Others (Please specify details)</span>
                    </label>
                  </div>

                  {formData.utilization_others && (
                    <div className="pt-2 animate-fadeIn">
                      <textarea
                        rows={2}
                        placeholder="Detail other financial allocations..."
                        value={formData.utilization_others_details || ''}
                        onChange={e => setFormData({ ...formData, utilization_others_details: e.target.value })}
                        className="w-full px-4 py-2.5 bg-white border border-slate-200 rounded-xl font-semibold text-xs text-slate-800 outline-none focus:ring-1 focus:ring-indigo-500 font-sans"
                      />
                    </div>
                  )}
                </div>
              </div>
            </>
          )}

          {formStep === 2 && (
            <>
              {/* SECTION G: DOCUMENTARY REQUIREMENTS */}
              <div className="bg-white p-8 rounded-3xl border border-slate-200 shadow-sm space-y-6">
                <div className="flex items-center gap-2 pb-4 border-b border-slate-100">
                  <span className="w-7 h-7 rounded-lg bg-indigo-50 text-indigo-600 font-black text-sm flex items-center justify-center font-mono">G</span>
                  <h4 className="text-sm font-black text-slate-900 uppercase tracking-widest font-sans">Documentary Requirements (File Attachments)</h4>
                </div>

                <div className="p-5 bg-indigo-50/30 border border-indigo-100 rounded-2xl flex items-start gap-4">
                  <Info className="w-5 h-5 text-indigo-600 shrink-0 mt-0.5" />
                  <div className="space-y-1">
                    <span className="text-[10px] font-black text-indigo-950 uppercase tracking-wider block font-sans">Digital Document Repository</span>
                    <p className="text-xs text-indigo-900/80 font-medium font-sans">
                      Please upload the required files below. You can either drag & drop files directly or click to browse. Supported formats: PDF, PNG, JPG.
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  <DocumentUploadZone
                    id="doc_annex_a_upload"
                    label='a.) Application Form Annex "A"'
                    description="Completed and accomplished 3-page official application form."
                    fileName={formData.doc_annex_a_file}
                    onFileAttached={(name) => setFormData({ ...formData, doc_annex_a: true, doc_annex_a_file: name })}
                    onFileRemoved={() => setFormData({ ...formData, doc_annex_a: false, doc_annex_a_file: '' })}
                  />

                  <DocumentUploadZone
                    id="doc_id_proof_upload"
                    label="b.) Primary Valid Identification"
                    description="Clear scanned copy of National ID / PhilID card or Senior Citizen Card."
                    fileName={formData.doc_id_proof_file}
                    onFileAttached={(name) => setFormData({ ...formData, doc_id_proof: true, doc_id_proof_file: name })}
                    onFileRemoved={() => setFormData({ ...formData, doc_id_proof: false, doc_id_proof_file: '' })}
                  />

                  <DocumentUploadZone
                    id="doc_birth_cert_upload"
                    label="c.) Certificate of Birth Verification"
                    description="Scanned PSA Certificate of Live Birth or verified OSCA record extract."
                    fileName={formData.doc_birth_cert_file}
                    onFileAttached={(name) => setFormData({ ...formData, doc_birth_cert: true, doc_birth_cert_file: name })}
                    onFileRemoved={() => setFormData({ ...formData, doc_birth_cert: false, doc_birth_cert_file: '' })}
                  />

                  <DocumentUploadZone
                    id="doc_residency_cert_upload"
                    label="d.) Barangay Residency Certificate"
                    description="Proof of local residency issued by the Barangay Captain."
                    fileName={formData.doc_residency_cert_file}
                    onFileAttached={(name) => setFormData({ ...formData, doc_residency_cert: true, doc_residency_cert_file: name })}
                    onFileRemoved={() => setFormData({ ...formData, doc_residency_cert: false, doc_residency_cert_file: '' })}
                  />

                  <DocumentUploadZone
                    id="doc_2x2_pic_upload"
                    label="e.) Recent 2x2 ID Photo"
                    description="Recent colored photo with white background (clear view of face)."
                    fileName={formData.doc_2x2_pic_file}
                    onFileAttached={(name) => setFormData({ ...formData, doc_2x2_pic: true, doc_2x2_pic_file: name })}
                    onFileRemoved={() => setFormData({ ...formData, doc_2x2_pic: false, doc_2x2_pic_file: '' })}
                  />

                  <DocumentUploadZone
                    id="doc_full_body_pic_upload"
                    label="f.) Full Body Picture (A4 size)"
                    description="Photograph of the senior citizen showing state of health and longevity."
                    fileName={formData.doc_full_body_pic_file}
                    onFileAttached={(name) => setFormData({ ...formData, doc_full_body_pic: true, doc_full_body_pic_file: name })}
                    onFileRemoved={() => setFormData({ ...formData, doc_full_body_pic: false, doc_full_body_pic_file: '' })}
                  />

                  <DocumentUploadZone
                    id="doc_endorsement_upload"
                    label="g.) Social Welfare Endorsement"
                    description="City Social Welfare and Development Office study/endorsement."
                    fileName={formData.doc_endorsement_file}
                    onFileAttached={(name) => setFormData({ ...formData, doc_endorsement: true, doc_endorsement_file: name })}
                    onFileRemoved={() => setFormData({ ...formData, doc_endorsement: false, doc_endorsement_file: '' })}
                  />
                </div>
              </div>

              {/* SECTION F: CERTIFICATION & SIGNATURE SIGN-OFF */}
              <div className="bg-white p-8 rounded-3xl border border-slate-200 shadow-sm space-y-6">
                <div className="flex items-center gap-2 pb-4 border-b border-slate-100">
                  <span className="w-7 h-7 rounded-lg bg-indigo-50 text-indigo-600 font-black text-sm flex items-center justify-center font-mono">F</span>
                  <h4 className="text-sm font-black text-slate-900 uppercase tracking-widest font-sans">Certification and Submission</h4>
                </div>

                <div className="bg-slate-50 p-6 rounded-2xl border border-slate-200 text-xs text-slate-600 leading-relaxed space-y-5">
                  <p className="font-sans font-medium text-justify">
                    I hereby certify under oath that all the information in this application form are true and correct. I authorize the verification of the information provided in this form as well as the usage and processing of the information by the National Commission of Senior Citizens in accordance with the R.A. No. 10173, otherwise known as the "Data Privacy Act of 2012", its Implementing Rules and Regulations, and issuances of the National Privacy Commission. I further warrant that I have complied with all the requirements and I have presented all pertinent documentary requirements.
                  </p>

                  {/* Dynamic Signature Drawing / Biometric thumbprint Pad */}
                  <div className="pt-2">
                    <SignaturePad
                      signatureType={formData.signature_type}
                      signatureData={formData.signature_data}
                      onSignatureChange={(type, data) => setFormData({
                        ...formData,
                        signature_type: type,
                        signature_data: data,
                        signed_by_applicant: data !== ''
                      })}
                    />
                  </div>

                  <div className="pt-4 flex flex-col sm:flex-row justify-between items-center gap-4">
                    <label className="flex items-center gap-3 bg-white px-5 py-3 rounded-xl border border-slate-200 cursor-pointer">
                      <input
                        type="checkbox"
                        required
                        checked={formData.signed_by_applicant}
                        onChange={e => setFormData({ ...formData, signed_by_applicant: e.target.checked })}
                        className="w-4 h-4 text-indigo-600 border-slate-300 rounded focus:ring-indigo-500 cursor-pointer"
                      />
                      <span className="text-xs font-extrabold text-slate-900 font-sans">
                        Applicant Signed / Thumbmarked Form {formData.signed_by_applicant ? "(Verified)" : "(Requires Signature/Thumbmark)"}
                      </span>
                    </label>

                    <div className="text-right">
                      <span className="text-[9px] font-bold text-slate-400 block font-sans uppercase">Date of Application</span>
                      <strong className="text-xs font-mono font-bold text-slate-800">{formData.date_applied}</strong>
                    </div>
                  </div>
                </div>
              </div>
            </>
          )}

          {/* Actions */}
          <div className="flex flex-col sm:flex-row gap-4 justify-between items-center pt-6 border-t border-slate-200">
            <div>
              {formStep === 2 && (
                <button
                  type="button"
                  onClick={() => {
                    setFormStep(1);
                    const form = document.getElementById('expanded-centenarian-form');
                    if (form) form.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                  className="px-6 py-3 bg-white border border-slate-200 text-slate-700 font-bold text-xs uppercase tracking-widest rounded-xl hover:bg-slate-50 transition-all cursor-pointer font-sans flex items-center gap-2 shadow-sm"
                >
                  <ChevronLeft className="w-4 h-4" />
                  Back to Personal Info
                </button>
              )}
            </div>
            
            <div className="flex flex-col sm:flex-row gap-3 w-full sm:w-auto justify-end">
              <button
                type="button"
                onClick={() => { setIsFormOpen(false); setSelectedCitizenForForm(null); setFormData(null); }}
                className="px-6 py-3 bg-slate-100 text-slate-600 hover:bg-slate-200 font-bold text-xs uppercase tracking-widest rounded-xl transition-all cursor-pointer font-sans"
              >
                Cancel
              </button>
              
              {formStep === 1 ? (
                <button
                  type="button"
                  onClick={handleNextStep}
                  className="px-8 py-3 bg-indigo-600 text-white font-bold text-xs uppercase tracking-widest rounded-xl hover:bg-indigo-700 transition-all shadow-lg hover:shadow-indigo-500/10 cursor-pointer font-sans flex items-center gap-2"
                >
                  Next: Attach Documents
                  <ChevronRight className="w-4 h-4" />
                </button>
              ) : (
                <button
                  type="submit"
                  className="px-8 py-3 bg-emerald-600 text-white font-bold text-xs uppercase tracking-widest rounded-xl hover:bg-emerald-700 transition-all shadow-lg hover:shadow-emerald-500/10 cursor-pointer font-sans"
                >
                  Save and Submit Application
                </button>
              )}
            </div>
          </div>

            </form>
          </div>
        </div>
      )}
    </div>
  );
}
