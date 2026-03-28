import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { 
  ArrowLeft, 
  Plus, 
  List, 
  FileText, 
  Save, 
  Copy, 
  Download,
  User,
  Car,
  Key,
  Camera,
  X,
  Check,
  AlertCircle,
  Search,
  Trash2,
  Eye,
  Calendar,
  MapPin,
  Hash,
  ChevronDown,
  RefreshCw
} from 'lucide-react';
import { GlassCard } from '@/components/ui/glass-card';

// ==================== CONSTANTS ====================
const APP_NAME = "SGW Pro";
const APP_VERSION = "2.0.0";
const LICENSE_PREFIX = "SGW";
const STORAGE_KEY = "sgw_licenses";

const REGIONS = [
  { code: "AC", name: "Acre" },
  { code: "AL", name: "Alagoas" },
  { code: "AP", name: "Amapá" },
  { code: "AM", name: "Amazonas" },
  { code: "BA", name: "Bahia" },
  { code: "CE", name: "Ceará" },
  { code: "DF", name: "Distrito Federal" },
  { code: "ES", name: "Espírito Santo" },
  { code: "GO", name: "Goiás" },
  { code: "MA", name: "Maranhão" },
  { code: "MT", name: "Mato Grosso" },
  { code: "MS", name: "Mato Grosso do Sul" },
  { code: "MG", name: "Minas Gerais" },
  { code: "PA", name: "Pará" },
  { code: "PB", name: "Paraíba" },
  { code: "PR", name: "Paraná" },
  { code: "PE", name: "Pernambuco" },
  { code: "PI", name: "Piauí" },
  { code: "RJ", name: "Rio de Janeiro" },
  { code: "RN", name: "Rio Grande do Norte" },
  { code: "RS", name: "Rio Grande do Sul" },
  { code: "RO", name: "Rondônia" },
  { code: "RR", name: "Roraima" },
  { code: "SC", name: "Santa Catarina" },
  { code: "SP", name: "São Paulo" },
  { code: "SE", name: "Sergipe" },
  { code: "TO", name: "Tocantins" }
];

const EQUIPMENT_TYPES = [
  { id: "witech", name: "Witech 2.0", brand: "Chrysler/FCA" },
  { id: "scanner", name: "Scanner OBD2", brand: "Universal" },
  { id: "obdstar", name: "OBDSTAR", brand: "Multi-marca" },
  { id: "autel", name: "Autel MaxiSys", brand: "Multi-marca" },
  { id: "launch", name: "Launch X431", brand: "Multi-marca" },
  { id: "other", name: "Outro", brand: "Personalizado" }
];

// ==================== UTILITIES ====================
const formatCPF = (value) => {
  const digits = value.replace(/\D/g, '').slice(0, 11);
  return digits.replace(/(\d{3})(\d{3})(\d{3})(\d{2})/, '$1.$2.$3-$4');
};

const formatCNPJ = (value) => {
  const digits = value.replace(/\D/g, '').slice(0, 14);
  return digits.replace(/(\d{2})(\d{3})(\d{3})(\d{4})(\d{2})/, '$1.$2.$3/$4-$5');
};

const validateCPF = (cpf) => {
  const cleaned = cpf.replace(/\D/g, '');
  if (cleaned.length !== 11) return false;
  if (/^(\d)\1+$/.test(cleaned)) return false;
  return true;
};

const validateCNPJ = (cnpj) => {
  const cleaned = cnpj.replace(/\D/g, '');
  if (cleaned.length !== 14) return false;
  if (/^(\d)\1+$/.test(cleaned)) return false;
  return true;
};

const generateLicenseKey = () => {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
  const segments = [];
  for (let i = 0; i < 4; i++) {
    let segment = '';
    for (let j = 0; j < 4; j++) {
      segment += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    segments.push(segment);
  }
  return `${LICENSE_PREFIX}-${segments.join('-')}`;
};

const generateHash = async (data) => {
  const str = JSON.stringify(data);
  const encoder = new TextEncoder();
  const dataBuffer = encoder.encode(str);
  const hashBuffer = await crypto.subtle.digest('SHA-256', dataBuffer);
  const hashArray = Array.from(new Uint8Array(hashBuffer));
  return hashArray.map(b => b.toString(16).padStart(2, '0')).join('').slice(0, 16).toUpperCase();
};

const formatDate = (date) => {
  return new Date(date).toLocaleDateString('pt-BR', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  });
};

// ==================== TOAST COMPONENT ====================
const Toast = ({ toasts, removeToast }) => {
  return (
    <div className="fixed top-4 right-4 z-50 space-y-2">
      {toasts.map((toast) => (
        <div
          key={toast.id}
          className={`
            flex items-center gap-3 p-4 rounded-xl shadow-2xl backdrop-blur-xl border
            animate-fadeInUp max-w-sm
            ${toast.type === 'success' ? 'bg-emerald-950/90 border-emerald-500/30' : ''}
            ${toast.type === 'error' ? 'bg-red-950/90 border-red-500/30' : ''}
            ${toast.type === 'warning' ? 'bg-amber-950/90 border-amber-500/30' : ''}
            ${toast.type === 'info' ? 'bg-blue-950/90 border-blue-500/30' : ''}
          `}
        >
          {toast.type === 'success' && <Check className="w-5 h-5 text-emerald-400" />}
          {toast.type === 'error' && <AlertCircle className="w-5 h-5 text-red-400" />}
          {toast.type === 'warning' && <AlertCircle className="w-5 h-5 text-amber-400" />}
          {toast.type === 'info' && <AlertCircle className="w-5 h-5 text-blue-400" />}
          <p className="text-sm text-white flex-1">{toast.message}</p>
          <button onClick={() => removeToast(toast.id)} className="text-white/50 hover:text-white">
            <X className="w-4 h-4" />
          </button>
        </div>
      ))}
    </div>
  );
};

// ==================== INPUT COMPONENT ====================
const FormInput = ({ label, icon: Icon, error, ...props }) => (
  <div className="form-group">
    <label className="text-xs font-semibold uppercase tracking-wider text-slate-500 mb-2 block">
      {label}
    </label>
    <div className="relative">
      {Icon && (
        <Icon className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
      )}
      <input
        className={`form-input ${Icon ? 'pl-10' : ''} ${error ? 'border-red-500/50' : ''}`}
        {...props}
      />
    </div>
    {error && <p className="text-xs text-red-400 mt-1">{error}</p>}
  </div>
);

// ==================== SELECT COMPONENT ====================
const FormSelect = ({ label, icon: Icon, options, error, ...props }) => (
  <div className="form-group">
    <label className="text-xs font-semibold uppercase tracking-wider text-slate-500 mb-2 block">
      {label}
    </label>
    <div className="relative">
      {Icon && (
        <Icon className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
      )}
      <select
        className={`form-input form-select ${Icon ? 'pl-10' : ''} ${error ? 'border-red-500/50' : ''}`}
        {...props}
      >
        <option value="">Selecione...</option>
        {options.map((opt) => (
          <option key={opt.value} value={opt.value}>{opt.label}</option>
        ))}
      </select>
    </div>
    {error && <p className="text-xs text-red-400 mt-1">{error}</p>}
  </div>
);

// ==================== IMAGE UPLOAD COMPONENT ====================
const ImageUpload = ({ label, images, onAdd, onRemove, maxImages = 4 }) => {
  const handleFileChange = (e) => {
    const files = Array.from(e.target.files);
    files.forEach(file => {
      if (file.type.startsWith('image/')) {
        const reader = new FileReader();
        reader.onload = (event) => {
          onAdd({
            id: Date.now() + Math.random(),
            data: event.target.result,
            name: file.name
          });
        };
        reader.readAsDataURL(file);
      }
    });
  };

  return (
    <div className="space-y-3">
      <label className="text-xs font-semibold uppercase tracking-wider text-slate-500 block">
        {label}
      </label>
      
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        {images.map((img, idx) => (
          <div key={img.id} className="thumbnail aspect-square group">
            <img src={img.data} alt={`Screenshot ${idx + 1}`} />
            <div className="thumbnail-overlay">
              <button
                data-testid={`remove-image-${idx}`}
                onClick={() => onRemove(img.id)}
                className="p-2 rounded-full bg-red-500/80 text-white hover:bg-red-500"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          </div>
        ))}
        
        {images.length < maxImages && (
          <label className="image-upload-zone aspect-square flex flex-col items-center justify-center gap-2">
            <Camera className="w-6 h-6 text-slate-500" />
            <span className="text-xs text-slate-500">Adicionar</span>
            <input
              data-testid="image-upload-input"
              type="file"
              accept="image/*"
              multiple
              onChange={handleFileChange}
              className="hidden"
            />
          </label>
        )}
      </div>
    </div>
  );
};

// ==================== LICENSE LIST MODAL ====================
const LicenseListModal = ({ isOpen, onClose, licenses, onSelect, onDelete }) => {
  const [search, setSearch] = useState('');

  const filteredLicenses = useMemo(() => {
    if (!search) return licenses;
    const query = search.toLowerCase();
    return licenses.filter(l => 
      l.customerName.toLowerCase().includes(query) ||
      l.licenseKey.toLowerCase().includes(query) ||
      l.vehicleVin?.toLowerCase().includes(query)
    );
  }, [licenses, search]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 modal-overlay" onClick={onClose} />
      <GlassCard className="relative w-full max-w-4xl max-h-[80vh] flex flex-col">
        {/* Header */}
        <div className="p-6 border-b border-white/5">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-heading text-xl font-bold text-white">Licenças Geradas</h2>
            <button
              data-testid="close-licenses-modal"
              onClick={onClose}
              className="p-2 rounded-lg hover:bg-white/5 text-slate-400 hover:text-white transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
          
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
            <input
              data-testid="search-licenses"
              type="text"
              placeholder="Buscar por nome, licença ou VIN..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="form-input pl-10 w-full"
            />
          </div>
        </div>

        {/* List */}
        <div className="flex-1 overflow-auto p-6">
          {filteredLicenses.length === 0 ? (
            <div className="text-center py-12">
              <FileText className="w-12 h-12 text-slate-600 mx-auto mb-3" />
              <p className="text-slate-400">Nenhuma licença encontrada</p>
            </div>
          ) : (
            <div className="space-y-3">
              {filteredLicenses.map((license, idx) => (
                <div
                  key={license.id}
                  className="flex items-center gap-4 p-4 rounded-xl bg-white/5 hover:bg-white/10 transition-colors group"
                >
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <span className="font-mono text-sm text-blue-400">{license.licenseKey}</span>
                      <span className="badge badge-blue">{license.equipmentType}</span>
                    </div>
                    <p className="text-white font-medium truncate">{license.customerName}</p>
                    <p className="text-xs text-slate-500">{formatDate(license.createdAt)}</p>
                  </div>
                  
                  <div className="flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                    <button
                      data-testid={`view-license-${idx}`}
                      onClick={() => { onSelect(license); onClose(); }}
                      className="p-2 rounded-lg bg-blue-500/20 text-blue-400 hover:bg-blue-500/30 transition-colors"
                    >
                      <Eye className="w-4 h-4" />
                    </button>
                    <button
                      data-testid={`delete-license-${idx}`}
                      onClick={() => onDelete(license.id)}
                      className="p-2 rounded-lg bg-red-500/20 text-red-400 hover:bg-red-500/30 transition-colors"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="p-4 border-t border-white/5 flex items-center justify-between">
          <p className="text-sm text-slate-500">
            {filteredLicenses.length} de {licenses.length} licenças
          </p>
        </div>
      </GlassCard>
    </div>
  );
};

// ==================== MAIN LICENSING SYSTEM COMPONENT ====================
const LicensingSystem = ({ onBack }) => {
  // State
  const [licenses, setLicenses] = useState([]);
  const [showListModal, setShowListModal] = useState(false);
  const [toasts, setToasts] = useState([]);
  const [isGenerating, setIsGenerating] = useState(false);
  const [generatedLicense, setGeneratedLicense] = useState(null);

  // Form State
  const [formData, setFormData] = useState({
    customerName: '',
    customerDocument: '',
    documentType: 'cpf',
    customerPhone: '',
    customerEmail: '',
    region: '',
    vehicleVin: '',
    vehiclePlate: '',
    vehicleModel: '',
    vehicleYear: '',
    equipmentType: '',
    equipmentSerial: '',
    sgwUsername: '',
    sgwPassword: '',
    observations: ''
  });

  const [screenshots, setScreenshots] = useState([]);
  const [errors, setErrors] = useState({});

  // Load licenses from localStorage
  useEffect(() => {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      try {
        setLicenses(JSON.parse(saved));
      } catch (e) {
        console.error('Error loading licenses:', e);
      }
    }
  }, []);

  // Save licenses to localStorage
  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(licenses));
  }, [licenses]);

  // Toast management
  const addToast = useCallback((type, message) => {
    const id = Date.now();
    setToasts(prev => [...prev, { id, type, message }]);
    setTimeout(() => {
      setToasts(prev => prev.filter(t => t.id !== id));
    }, 4000);
  }, []);

  const removeToast = useCallback((id) => {
    setToasts(prev => prev.filter(t => t.id !== id));
  }, []);

  // Form handlers - memoized to prevent unnecessary re-renders
  const handleChange = useCallback((field, value) => {
    let formattedValue = value;
    
    if (field === 'customerDocument') {
      if (formData.documentType === 'cpf') {
        formattedValue = formatCPF(value);
      } else {
        formattedValue = formatCNPJ(value);
      }
    }

    setFormData(prev => ({ ...prev, [field]: formattedValue }));
    
    if (errors[field]) {
      setErrors(prev => ({ ...prev, [field]: null }));
    }
  }, [formData.documentType, errors]);

  const validateForm = useCallback(() => {
    const newErrors = {};

    if (!formData.customerName.trim()) {
      newErrors.customerName = 'Nome é obrigatório';
    }

    if (!formData.customerDocument.trim()) {
      newErrors.customerDocument = 'Documento é obrigatório';
    } else if (formData.documentType === 'cpf' && !validateCPF(formData.customerDocument)) {
      newErrors.customerDocument = 'CPF inválido';
    } else if (formData.documentType === 'cnpj' && !validateCNPJ(formData.customerDocument)) {
      newErrors.customerDocument = 'CNPJ inválido';
    }

    if (!formData.region) {
      newErrors.region = 'Estado é obrigatório';
    }

    if (!formData.vehicleVin.trim()) {
      newErrors.vehicleVin = 'VIN/Chassi é obrigatório';
    } else if (formData.vehicleVin.replace(/\s/g, '').length !== 17) {
      newErrors.vehicleVin = 'VIN deve ter 17 caracteres';
    }

    if (!formData.equipmentType) {
      newErrors.equipmentType = 'Tipo de equipamento é obrigatório';
    }

    if (!formData.equipmentSerial.trim()) {
      newErrors.equipmentSerial = 'Serial do equipamento é obrigatório';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  }, [formData.customerName, formData.customerDocument, formData.documentType, 
      formData.region, formData.vehicleVin, formData.equipmentType, formData.equipmentSerial]);

  const handleGenerateLicense = useCallback(async () => {
    if (!validateForm()) {
      addToast('error', 'Por favor, corrija os erros no formulário');
      return;
    }

    // Check for duplicate VIN
    const existingLicense = licenses.find(l => 
      l.vehicleVin.replace(/\s/g, '').toUpperCase() === formData.vehicleVin.replace(/\s/g, '').toUpperCase()
    );

    if (existingLicense) {
      addToast('warning', `Atenção: Já existe uma licença para este VIN (${existingLicense.licenseKey})`);
    }

    setIsGenerating(true);

    try {
      const licenseKey = generateLicenseKey();
      const validationHash = await generateHash({
        key: licenseKey,
        vin: formData.vehicleVin,
        serial: formData.equipmentSerial,
        timestamp: Date.now()
      });

      const newLicense = {
        id: Date.now().toString(),
        licenseKey,
        validationHash,
        ...formData,
        screenshots: screenshots.map(s => s.data),
        createdAt: new Date().toISOString(),
        version: APP_VERSION
      };

      setLicenses(prev => [newLicense, ...prev]);
      setGeneratedLicense(newLicense);
      addToast('success', 'Licença gerada com sucesso!');

    } catch (error) {
      console.error('Error generating license:', error);
      addToast('error', 'Erro ao gerar licença');
    } finally {
      setIsGenerating(false);
    }
  };

  const handleCopyLicense = useCallback(async () => {
    if (generatedLicense) {
      try {
        // Try modern clipboard API first
        if (navigator.clipboard && navigator.clipboard.writeText) {
          await navigator.clipboard.writeText(generatedLicense.licenseKey);
          addToast('info', 'Chave copiada para a área de transferência');
        } else {
          // Fallback for older browsers or permission issues
          const textArea = document.createElement('textarea');
          textArea.value = generatedLicense.licenseKey;
          textArea.style.position = 'fixed';
          textArea.style.left = '-9999px';
          textArea.style.top = '-9999px';
          document.body.appendChild(textArea);
          textArea.focus();
          textArea.select();
          
          try {
            document.execCommand('copy');
            addToast('info', 'Chave copiada para a área de transferência');
          } catch (e) {
            addToast('warning', `Chave: ${generatedLicense.licenseKey}`);
          }
          
          document.body.removeChild(textArea);
        }
      } catch (err) {
        // If clipboard fails, show the key in a toast so user can copy manually
        console.warn('Clipboard error:', err);
        addToast('info', `Chave: ${generatedLicense.licenseKey}`);
      }
    }
  }, [generatedLicense, addToast]);

  const handleNewLicense = useCallback(() => {
    setFormData({
      customerName: '',
      customerDocument: '',
      documentType: 'cpf',
      customerPhone: '',
      customerEmail: '',
      region: '',
      vehicleVin: '',
      vehiclePlate: '',
      vehicleModel: '',
      vehicleYear: '',
      equipmentType: '',
      equipmentSerial: '',
      sgwUsername: '',
      sgwPassword: '',
      observations: ''
    });
    setScreenshots([]);
    setGeneratedLicense(null);
    setErrors({});
  }, []);

  const handleSelectLicense = useCallback((license) => {
    setGeneratedLicense(license);
    setFormData({
      customerName: license.customerName,
      customerDocument: license.customerDocument,
      documentType: license.documentType || 'cpf',
      customerPhone: license.customerPhone || '',
      customerEmail: license.customerEmail || '',
      region: license.region,
      vehicleVin: license.vehicleVin,
      vehiclePlate: license.vehiclePlate || '',
      vehicleModel: license.vehicleModel || '',
      vehicleYear: license.vehicleYear || '',
      equipmentType: license.equipmentType,
      equipmentSerial: license.equipmentSerial,
      sgwUsername: license.sgwUsername || '',
      sgwPassword: license.sgwPassword || '',
      observations: license.observations || ''
    });
    setScreenshots(license.screenshots?.map((data, idx) => ({ id: idx, data })) || []);
  }, []);

  const handleDeleteLicense = useCallback((id) => {
    setLicenses(prev => prev.filter(l => l.id !== id));
    if (generatedLicense?.id === id) {
      handleNewLicense();
    }
    addToast('info', 'Licença removida');
  }, [generatedLicense, handleNewLicense, addToast]);

  return (
    <div className="min-h-screen bg-midnight-900 p-4 md:p-8">
      <Toast toasts={toasts} removeToast={removeToast} />
      
      <LicenseListModal
        isOpen={showListModal}
        onClose={() => setShowListModal(false)}
        licenses={licenses}
        onSelect={handleSelectLicense}
        onDelete={handleDeleteLicense}
      />

      {/* Header */}
      <header className="max-w-7xl mx-auto mb-8">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <button
              data-testid="back-to-landing"
              onClick={onBack}
              className="p-2 rounded-lg bg-white/5 hover:bg-white/10 text-white transition-colors"
            >
              <ArrowLeft className="w-5 h-5" />
            </button>
            <div>
              <h1 className="font-heading text-2xl md:text-3xl font-bold text-white">
                {APP_NAME} <span className="text-blue-400">Sistema</span>
              </h1>
              <p className="text-sm text-slate-500">Sistema de Licenciamento v{APP_VERSION}</p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <button
              data-testid="new-license-btn"
              onClick={handleNewLicense}
              className="inline-flex items-center gap-2 px-4 py-2.5 bg-white/5 text-white rounded-lg hover:bg-white/10 transition-colors border border-white/10"
            >
              <Plus className="w-4 h-4" />
              <span className="hidden sm:inline">Nova</span>
            </button>
            <button
              data-testid="view-licenses-btn"
              onClick={() => setShowListModal(true)}
              className="inline-flex items-center gap-2 px-4 py-2.5 bg-white/5 text-white rounded-lg hover:bg-white/10 transition-colors border border-white/10"
            >
              <List className="w-4 h-4" />
              <span className="hidden sm:inline">Licenças</span>
              <span className="badge badge-blue text-xs">{licenses.length}</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto grid lg:grid-cols-3 gap-6">
        {/* Form Section */}
        <div className="lg:col-span-2 space-y-6">
          {/* Customer Info */}
          <GlassCard className="p-6">
            <div className="flex items-center gap-3 mb-6">
              <div className="w-10 h-10 rounded-xl bg-blue-500/20 flex items-center justify-center">
                <User className="w-5 h-5 text-blue-400" />
              </div>
              <div>
                <h2 className="font-heading text-lg font-bold text-white">Dados do Cliente</h2>
                <p className="text-xs text-slate-500">Informações do proprietário/responsável</p>
              </div>
            </div>

            <div className="grid md:grid-cols-2 gap-4">
              <FormInput
                label="Nome Completo"
                icon={User}
                data-testid="customer-name"
                placeholder="Nome do cliente"
                value={formData.customerName}
                onChange={(e) => handleChange('customerName', e.target.value)}
                error={errors.customerName}
              />

              <div className="grid grid-cols-3 gap-2">
                <div className="col-span-1">
                  <FormSelect
                    label="Tipo"
                    data-testid="document-type"
                    options={[
                      { value: 'cpf', label: 'CPF' },
                      { value: 'cnpj', label: 'CNPJ' }
                    ]}
                    value={formData.documentType}
                    onChange={(e) => {
                      handleChange('documentType', e.target.value);
                      handleChange('customerDocument', '');
                    }}
                  />
                </div>
                <div className="col-span-2">
                  <FormInput
                    label="Documento"
                    data-testid="customer-document"
                    placeholder={formData.documentType === 'cpf' ? '000.000.000-00' : '00.000.000/0000-00'}
                    value={formData.customerDocument}
                    onChange={(e) => handleChange('customerDocument', e.target.value)}
                    error={errors.customerDocument}
                  />
                </div>
              </div>

              <FormInput
                label="Telefone"
                data-testid="customer-phone"
                placeholder="(00) 00000-0000"
                value={formData.customerPhone}
                onChange={(e) => handleChange('customerPhone', e.target.value)}
              />

              <FormSelect
                label="Estado"
                icon={MapPin}
                data-testid="customer-region"
                options={REGIONS.map(r => ({ value: r.code, label: `${r.code} - ${r.name}` }))}
                value={formData.region}
                onChange={(e) => handleChange('region', e.target.value)}
                error={errors.region}
              />
            </div>
          </GlassCard>

          {/* Vehicle Info */}
          <GlassCard className="p-6">
            <div className="flex items-center gap-3 mb-6">
              <div className="w-10 h-10 rounded-xl bg-cyan-500/20 flex items-center justify-center">
                <Car className="w-5 h-5 text-cyan-400" />
              </div>
              <div>
                <h2 className="font-heading text-lg font-bold text-white">Dados do Veículo</h2>
                <p className="text-xs text-slate-500">Informações do veículo a ser ativado</p>
              </div>
            </div>

            <div className="grid md:grid-cols-2 gap-4">
              <FormInput
                label="VIN / Chassi"
                icon={Hash}
                data-testid="vehicle-vin"
                placeholder="00000000000000000"
                value={formData.vehicleVin}
                onChange={(e) => handleChange('vehicleVin', e.target.value.toUpperCase())}
                error={errors.vehicleVin}
                maxLength={17}
              />

              <FormInput
                label="Placa"
                data-testid="vehicle-plate"
                placeholder="ABC-1234"
                value={formData.vehiclePlate}
                onChange={(e) => handleChange('vehiclePlate', e.target.value.toUpperCase())}
              />

              <FormInput
                label="Modelo"
                data-testid="vehicle-model"
                placeholder="Ex: Fiat Toro"
                value={formData.vehicleModel}
                onChange={(e) => handleChange('vehicleModel', e.target.value)}
              />

              <FormInput
                label="Ano"
                icon={Calendar}
                data-testid="vehicle-year"
                placeholder="2024"
                value={formData.vehicleYear}
                onChange={(e) => handleChange('vehicleYear', e.target.value)}
                maxLength={4}
              />
            </div>
          </GlassCard>

          {/* Equipment Info */}
          <GlassCard className="p-6">
            <div className="flex items-center gap-3 mb-6">
              <div className="w-10 h-10 rounded-xl bg-purple-500/20 flex items-center justify-center">
                <Key className="w-5 h-5 text-purple-400" />
              </div>
              <div>
                <h2 className="font-heading text-lg font-bold text-white">Equipamento & SGW</h2>
                <p className="text-xs text-slate-500">Dados do equipamento e credenciais SGW</p>
              </div>
            </div>

            <div className="grid md:grid-cols-2 gap-4">
              <FormSelect
                label="Tipo de Equipamento"
                data-testid="equipment-type"
                options={EQUIPMENT_TYPES.map(e => ({ value: e.id, label: `${e.name} (${e.brand})` }))}
                value={formData.equipmentType}
                onChange={(e) => handleChange('equipmentType', e.target.value)}
                error={errors.equipmentType}
              />

              <FormInput
                label="Serial do Equipamento"
                icon={Hash}
                data-testid="equipment-serial"
                placeholder="Número de série"
                value={formData.equipmentSerial}
                onChange={(e) => handleChange('equipmentSerial', e.target.value.toUpperCase())}
                error={errors.equipmentSerial}
              />

              <FormInput
                label="Usuário SGW"
                icon={User}
                data-testid="sgw-username"
                placeholder="Usuário do portal SGW"
                value={formData.sgwUsername}
                onChange={(e) => handleChange('sgwUsername', e.target.value)}
              />

              <FormInput
                label="Senha SGW"
                icon={Key}
                data-testid="sgw-password"
                type="password"
                placeholder="••••••••"
                value={formData.sgwPassword}
                onChange={(e) => handleChange('sgwPassword', e.target.value)}
              />
            </div>
          </GlassCard>

          {/* Screenshots */}
          <GlassCard className="p-6">
            <div className="flex items-center gap-3 mb-6">
              <div className="w-10 h-10 rounded-xl bg-amber-500/20 flex items-center justify-center">
                <Camera className="w-5 h-5 text-amber-400" />
              </div>
              <div>
                <h2 className="font-heading text-lg font-bold text-white">Capturas de Tela</h2>
                <p className="text-xs text-slate-500">Evidências do processo de ativação</p>
              </div>
            </div>

            <ImageUpload
              label="Screenshots (máx. 4)"
              images={screenshots}
              onAdd={(img) => setScreenshots(prev => [...prev, img].slice(0, 4))}
              onRemove={(id) => setScreenshots(prev => prev.filter(s => s.id !== id))}
            />
          </GlassCard>

          {/* Observations */}
          <GlassCard className="p-6">
            <label className="text-xs font-semibold uppercase tracking-wider text-slate-500 mb-2 block">
              Observações
            </label>
            <textarea
              data-testid="observations"
              className="form-input min-h-[100px] resize-none"
              placeholder="Observações adicionais sobre a ativação..."
              value={formData.observations}
              onChange={(e) => handleChange('observations', e.target.value)}
            />
          </GlassCard>
        </div>

        {/* Sidebar - License Preview */}
        <div className="space-y-6">
          <GlassCard className="p-6 sticky top-8">
            <div className="text-center mb-6">
              <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center mx-auto mb-4">
                <Key className="w-8 h-8 text-white" />
              </div>
              <h3 className="font-heading text-lg font-bold text-white">Licença SGW Pro</h3>
              <p className="text-xs text-slate-500">Sistema de Licenciamento</p>
            </div>

            {generatedLicense ? (
              <div className="space-y-4">
                <div className="p-4 rounded-xl bg-gradient-to-br from-blue-500/10 to-purple-500/10 border border-blue-500/30">
                  <p className="text-xs text-slate-400 mb-2 text-center">Chave de Licença</p>
                  <p className="font-mono text-lg text-blue-400 text-center tracking-wider">
                    {generatedLicense.licenseKey}
                  </p>
                </div>

                <div className="p-3 rounded-lg bg-white/5">
                  <p className="text-xs text-slate-500 mb-1">Hash de Validação</p>
                  <p className="font-mono text-xs text-slate-300 break-all">
                    {generatedLicense.validationHash}
                  </p>
                </div>

                <div className="grid grid-cols-2 gap-3 text-sm">
                  <div className="p-3 rounded-lg bg-white/5">
                    <p className="text-xs text-slate-500">Cliente</p>
                    <p className="text-white truncate">{generatedLicense.customerName}</p>
                  </div>
                  <div className="p-3 rounded-lg bg-white/5">
                    <p className="text-xs text-slate-500">Estado</p>
                    <p className="text-white">{generatedLicense.region}</p>
                  </div>
                  <div className="p-3 rounded-lg bg-white/5 col-span-2">
                    <p className="text-xs text-slate-500">VIN/Chassi</p>
                    <p className="font-mono text-white text-xs">{generatedLicense.vehicleVin}</p>
                  </div>
                </div>

                <div className="divider my-4" />

                <div className="grid grid-cols-2 gap-2">
                  <button
                    data-testid="copy-license-btn"
                    onClick={handleCopyLicense}
                    className="inline-flex items-center justify-center gap-2 px-4 py-2.5 bg-white/5 text-white rounded-lg hover:bg-white/10 transition-colors border border-white/10 text-sm"
                  >
                    <Copy className="w-4 h-4" />
                    Copiar
                  </button>
                  <button
                    data-testid="download-pdf-btn"
                    className="inline-flex items-center justify-center gap-2 px-4 py-2.5 bg-white/5 text-white rounded-lg hover:bg-white/10 transition-colors border border-white/10 text-sm"
                  >
                    <Download className="w-4 h-4" />
                    PDF
                  </button>
                </div>
              </div>
            ) : (
              <div className="text-center py-8">
                <FileText className="w-12 h-12 text-slate-600 mx-auto mb-3" />
                <p className="text-slate-400 text-sm">Preencha o formulário e gere uma nova licença</p>
              </div>
            )}

            <div className="divider my-6" />

            <button
              data-testid="generate-license-btn"
              onClick={handleGenerateLicense}
              disabled={isGenerating}
              className="w-full inline-flex items-center justify-center gap-2 px-6 py-4 bg-gradient-to-r from-blue-600 to-blue-500 text-white font-semibold rounded-xl shadow-glow-blue hover:shadow-glow-blue-lg transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isGenerating ? (
                <>
                  <RefreshCw className="w-5 h-5 animate-spin" />
                  Gerando...
                </>
              ) : (
                <>
                  <Save className="w-5 h-5" />
                  Gerar Licença
                </>
              )}
            </button>
          </GlassCard>
        </div>
      </main>

      {/* Footer */}
      <footer className="max-w-7xl mx-auto mt-12 py-6 border-t border-white/5">
        <div className="flex flex-col md:flex-row items-center justify-between gap-4 text-sm text-slate-500">
          <p>{APP_NAME} v{APP_VERSION} - Aberama Brasil</p>
          <p>{licenses.length} licenças armazenadas localmente</p>
        </div>
      </footer>
    </div>
  );
};

export default LicensingSystem;
