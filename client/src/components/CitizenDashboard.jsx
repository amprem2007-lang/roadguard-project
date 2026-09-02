import React, { useState } from 'react';
import { MapContainer, TileLayer, Marker, useMapEvents } from 'react-leaflet';
import {
  Camera,
  Upload,
  MapPin,
  Compass,
  AlertCircle,
  CheckCircle2,
  Sparkles,
  ArrowRight,
  Shield,
  Copy,
  Video,
  FileText,
  Mic,
  MicOff,
  Volume2
} from 'lucide-react';

import { SAMPLE_IMAGES, CITY_PRESETS } from '../constants/sampleImages';
import { submitComplaint } from '../services/api';
import { SeverityBadge, RiskScoreBar } from './SeverityBadge';
import { StatusBadge, SlaCountdownBadge } from './StatusBadge';
import { citizenLocationPinIcon } from '../utils/mapIcons';
import { useTranslation } from '../i18n/LanguageContext';
import { useVoiceInput } from '../hooks/useVoiceInput';
import { TextToSpeechButton } from './TextToSpeechButton';

// Sub-component for Leaflet click-to-pin
function MapPinDropper({ position, setPosition, setAddress }) {
  useMapEvents({
    click(e) {
      const { lat, lng } = e.latlng;
      setPosition([lat, lng]);
      setAddress(`Pinned Location (${lat.toFixed(4)}, ${lng.toFixed(4)})`);
    }
  });

  return position ? <Marker position={position} icon={citizenLocationPinIcon} /> : null;
}

export function CitizenDashboard({ complaints = [], onRefresh, initialTab = 'report' }) {
  const { t, currentLang } = useTranslation();
  const [activeTab, setActiveTab] = useState(initialTab); // 'report' | 'track'

  React.useEffect(() => {
    if (initialTab) setActiveTab(initialTab);
  }, [initialTab]);
  
  // Form states
  const [issueType, setIssueType] = useState('Pothole');
  const [description, setDescription] = useState('');
  const [selectedImage, setSelectedImage] = useState(SAMPLE_IMAGES[0].url);
  const [imageFile, setImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState(SAMPLE_IMAGES[0].url);
  const [videoUrl, setVideoUrl] = useState('');
  const [location, setLocation] = useState([12.9716, 77.5946]); // City Center default
  const [address, setAddress] = useState('MG Road Junction, Ward 4');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState('');

  // AI Analysis Results Modal / Display
  const [recentSubmission, setRecentSubmission] = useState(null);

  // Search in Track Tab
  const [searchId, setSearchId] = useState('');

  // Voice Input Hook: seamlessly appends speech to the description in current language
  const handleVoiceTranscript = (transcript) => {
    setDescription(prev => {
      const trimmed = prev.trim();
      return trimmed ? `${trimmed} ${transcript.trim()}` : transcript.trim();
    });
  };

  const {
    isListening,
    isSupported: isVoiceSupported,
    errorMessage: voiceError,
    startListening,
    stopListening
  } = useVoiceInput(handleVoiceTranscript);

  // Use browser geolocation
  const handleUseCurrentLocation = () => {
    if (!navigator.geolocation) {
      alert('Geolocation is not supported by your browser.');
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const { latitude, longitude } = pos.coords;
        setLocation([latitude, longitude]);
        setAddress(`GPS Verified Location (${latitude.toFixed(4)}, ${longitude.toFixed(4)})`);
      },
      () => {
        alert('Could not retrieve GPS location. Using default city coordinates.');
      }
    );
  };

  // Handle local file upload
  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setImageFile(file);
      const preview = URL.createObjectURL(file);
      setImagePreview(preview);
      setSelectedImage('');
    }
  };

  // Select sample preset image
  const handleSelectSample = (sample) => {
    setImageFile(null);
    setSelectedImage(sample.url);
    setImagePreview(sample.url);
    setIssueType(sample.issueType);
    setDescription(sample.description);
  };

  // Submit Complaint
  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!description.trim()) {
      setSubmitError('Please enter a brief issue description.');
      return;
    }

    setIsSubmitting(true);
    setSubmitError('');

    try {
      let res;
      if (imageFile) {
        const formData = new FormData();
        formData.append('image', imageFile);
        formData.append('issueType', issueType);
        formData.append('description', description);
        formData.append('latitude', location[0]);
        formData.append('longitude', location[1]);
        formData.append('address', address);
        if (videoUrl) formData.append('videoUrl', videoUrl);
        formData.append('reportedBy', 'Citizen Civic Portal');
        res = await submitComplaint(formData);
      } else {
        const payload = {
          imageUrl: selectedImage,
          issueType,
          description,
          latitude: location[0],
          longitude: location[1],
          address,
          videoUrl,
          reportedBy: 'Citizen Civic Portal'
        };
        res = await submitComplaint(payload);
      }

      setRecentSubmission(res);
      if (onRefresh) onRefresh();
    } catch (err) {
      setSubmitError(err.message || 'Submission failed. Please check network.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const filteredTrackComplaints = complaints.filter(c =>
    !searchId ||
    c.id.toLowerCase().includes(searchId.toLowerCase()) ||
    c.description?.toLowerCase().includes(searchId.toLowerCase())
  );

  const getLocalizedCategory = (type) => {
    switch (type) {
      case 'Pothole': return t('issueTypes.pothole');
      case 'Damaged Road': return t('issueTypes.damagedRoad');
      case 'Waterlogging': return t('issueTypes.waterlogging');
      case 'Road Obstruction': return t('issueTypes.obstruction');
      default: return t('issueTypes.other');
    }
  };

  return (
    <div className="space-y-8 py-4">
      
      {/* Tab Switcher: Report vs Track */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-800 pb-4">
        <div>
          <h2 className="text-2xl font-bold text-white font-mono flex items-center gap-2">
            <Shield className="w-6 h-6 text-blue-400" />
            {t('citizen.portalTitle')}
          </h2>
          <p className="text-sm text-slate-400">
            {t('citizen.portalDesc')}
          </p>
        </div>

        <div className="flex items-center gap-1 bg-slate-900 border border-slate-800 p-1 rounded-xl self-start sm:self-auto">
          <button
            onClick={() => setActiveTab('report')}
            className={`px-4 py-2 rounded-lg text-xs font-semibold transition-all ${
              activeTab === 'report' ? 'bg-blue-600 text-white shadow-md' : 'text-slate-400 hover:text-white'
            }`}
          >
            {t('citizen.reportTab')}
          </button>
          <button
            onClick={() => setActiveTab('track')}
            className={`px-4 py-2 rounded-lg text-xs font-semibold transition-all ${
              activeTab === 'track' ? 'bg-blue-600 text-white shadow-md' : 'text-slate-400 hover:text-white'
            }`}
          >
            {t('citizen.trackTab')} ({complaints.length})
          </button>
        </div>
      </div>

      {/* TAB 1: REPORT COMPLAINT */}
      {activeTab === 'report' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          
          {/* Left Form: Defect Details & Photo */}
          <div className="lg:col-span-7 space-y-6">
            <form onSubmit={handleSubmit} className="bg-slate-900/90 border border-slate-800 rounded-2xl p-6 space-y-6 shadow-xl">
              
              <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                <span className="text-xs font-mono font-bold uppercase text-cyan-400 tracking-wider">
                  {t('citizen.step1')}
                </span>
                <span className="text-[11px] text-slate-400">{t('citizen.step1Hint')}</span>
              </div>

              {/* Issue Type Selector */}
              <div className="space-y-2">
                <label className="text-xs font-semibold text-slate-300 uppercase tracking-wider">
                  {t('citizen.category')}
                </label>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                  {['Pothole', 'Damaged Road', 'Waterlogging', 'Road Obstruction', 'Other'].map((type) => (
                    <button
                      key={type}
                      type="button"
                      onClick={() => setIssueType(type)}
                      className={`p-3 rounded-xl border text-xs font-semibold transition-all text-left flex items-center justify-between ${
                        issueType === type
                          ? 'bg-blue-600/20 border-blue-500 text-white ring-1 ring-blue-500 shadow-md'
                          : 'bg-slate-950 border-slate-800 text-slate-400 hover:border-slate-700 hover:text-slate-200'
                      }`}
                    >
                      <span>{getLocalizedCategory(type)}</span>
                      {issueType === type && <CheckCircle2 className="w-3.5 h-3.5 text-blue-400" />}
                    </button>
                  ))}
                </div>
              </div>

              {/* Photo Upload & Sample Presets */}
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-semibold text-slate-300 uppercase tracking-wider">
                    {t('citizen.photoLabel')}
                  </label>
                  <span className="text-[11px] text-cyan-400 font-mono">{t('citizen.photoHint')}</span>
                </div>

                {/* Sample Presets Strip */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  {SAMPLE_IMAGES.slice(0, 4).map((sample) => (
                    <button
                      key={sample.id}
                      type="button"
                      onClick={() => handleSelectSample(sample)}
                      className={`group relative rounded-lg overflow-hidden border transition-all text-left ${
                        imagePreview === sample.url
                          ? 'border-cyan-400 ring-2 ring-cyan-400/50 shadow-md'
                          : 'border-slate-800 hover:border-slate-600 opacity-80 hover:opacity-100'
                      }`}
                    >
                      <img src={sample.url} alt={sample.label} className="w-full h-16 object-cover" />
                      <div className="p-1 bg-slate-950 text-[10px] truncate text-slate-300 font-medium">
                        {sample.label}
                      </div>
                    </button>
                  ))}
                </div>

                {/* Custom File Upload Input */}
                <div className="border-2 border-dashed border-slate-700 hover:border-slate-500 rounded-xl p-4 text-center cursor-pointer relative bg-slate-950/50 transition-colors">
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleFileChange}
                    className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                  />
                  <div className="flex flex-col items-center gap-2 text-slate-400">
                    <Upload className="w-6 h-6 text-cyan-400" />
                    <span className="text-xs">
                      {t('citizen.dragDrop')}
                    </span>
                  </div>
                </div>

                {/* Image Preview Box */}
                {imagePreview && (
                  <div className="relative rounded-xl overflow-hidden border border-slate-700 bg-slate-950 max-h-48 flex items-center justify-center">
                    <img src={imagePreview} alt="Defect preview" className="w-full h-48 object-cover" />
                    <div className="absolute top-2 left-2 bg-slate-950/80 backdrop-blur-md px-2 py-1 rounded text-[10px] font-mono text-cyan-300 border border-slate-700">
                      {t('citizen.photoReady')}
                    </div>
                  </div>
                )}
              </div>

              {/* Optional Video Upload/URL */}
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-slate-300 flex items-center gap-1">
                  <Video className="w-3.5 h-3.5 text-slate-400" />
                  {t('citizen.videoLabel')}
                </label>
                <input
                  type="text"
                  placeholder={t('citizen.videoPlaceholder')}
                  value={videoUrl}
                  onChange={(e) => setVideoUrl(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-blue-500"
                />
              </div>

              {/* Description & Voice Input Integration */}
              <div className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-semibold text-slate-300 flex items-center gap-1">
                    <FileText className="w-3.5 h-3.5 text-slate-400" />
                    {t('citizen.descLabel')}
                  </label>

                  {/* Native SpeechRecognition Voice Input Button */}
                  {isVoiceSupported ? (
                    <button
                      type="button"
                      onClick={isListening ? stopListening : startListening}
                      className={`flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-medium transition-all ${
                        isListening
                          ? 'bg-rose-600 text-white shadow-lg shadow-rose-600/30 animate-pulse'
                          : 'bg-slate-800 hover:bg-slate-700 text-cyan-300 border border-cyan-500/40'
                      }`}
                      title={`Speak in ${currentLang?.nativeName} (${currentLang?.speechLocale})`}
                      aria-label={isListening ? t('citizen.voiceStop') : t('citizen.voiceInput')}
                    >
                      {isListening ? (
                        <>
                          <MicOff className="w-3.5 h-3.5 text-white" />
                          <span>{t('citizen.voiceListening')}</span>
                        </>
                      ) : (
                        <>
                          <Mic className="w-3.5 h-3.5 text-cyan-400" />
                          <span>{t('citizen.voiceInput')} ({currentLang?.nativeName})</span>
                        </>
                      )}
                    </button>
                  ) : null}
                </div>

                {voiceError && (
                  <div className="p-2 bg-amber-950/80 border border-amber-800 text-amber-300 text-[11px] rounded-lg">
                    {voiceError}
                  </div>
                )}

                <textarea
                  rows={3}
                  placeholder={t('citizen.descPlaceholder')}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-blue-500"
                  required
                />
              </div>

              {submitError && (
                <div className="p-3 bg-red-950/80 border border-red-800 text-red-300 text-xs rounded-xl flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  <span>{submitError}</span>
                </div>
              )}

              {/* Submit Button */}
              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full py-3.5 rounded-xl bg-gradient-to-r from-blue-600 via-indigo-600 to-cyan-500 hover:from-blue-500 hover:to-cyan-400 text-white font-bold text-sm shadow-xl shadow-blue-600/25 transition-all flex items-center justify-center gap-2 disabled:opacity-50 cursor-pointer"
              >
                {isSubmitting ? (
                  <>
                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                    {t('citizen.submitting')}
                  </>
                ) : (
                  <>
                    <Sparkles className="w-4 h-4 text-cyan-200" />
                    {t('citizen.submitBtn')}
                    <ArrowRight className="w-4 h-4" />
                  </>
                )}
              </button>

            </form>
          </div>

          {/* Right Column: Interactive Location Picker */}
          <div className="lg:col-span-5 space-y-6">
            <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-6 space-y-4 shadow-xl">
              
              <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                <span className="text-xs font-mono font-bold uppercase text-cyan-400 tracking-wider">
                  {t('citizen.step2')}
                </span>
                <span className="text-[11px] text-slate-400">{t('citizen.step2Hint')}</span>
              </div>

              {/* Location Actions */}
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={handleUseCurrentLocation}
                  className="flex-1 px-3 py-2 rounded-xl bg-blue-900/60 hover:bg-blue-900 text-blue-200 border border-blue-700/60 text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors"
                >
                  <Compass className="w-3.5 h-3.5 text-cyan-400" />
                  {t('citizen.currentLocation')}
                </button>
              </div>

              {/* City Presets */}
              <div className="space-y-1.5">
                <span className="text-[11px] font-mono text-slate-400">{t('citizen.quickPresets')}</span>
                <div className="flex flex-wrap gap-1.5">
                  {CITY_PRESETS.map((p) => (
                    <button
                      key={p.name}
                      type="button"
                      onClick={() => {
                        setLocation([p.lat, p.lng]);
                        setAddress(p.address);
                      }}
                      className="px-2.5 py-1 rounded-lg bg-slate-950 border border-slate-800 hover:border-slate-600 text-[11px] text-slate-300 transition-colors"
                    >
                      {p.name}
                    </button>
                  ))}
                </div>
              </div>

              {/* Leaflet Interactive Map */}
              <div className="h-64 rounded-xl overflow-hidden border border-slate-700 shadow-inner relative z-0">
                <MapContainer center={location} zoom={13} scrollWheelZoom={false} className="h-full w-full">
                  <TileLayer
                    attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
                    url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                  />
                  <MapPinDropper position={location} setPosition={setLocation} setAddress={setAddress} />
                </MapContainer>
              </div>

              {/* Coordinates Readout */}
              <div className="rounded-xl bg-slate-950 border border-slate-800 p-3 space-y-1.5 font-mono text-xs">
                <div className="flex justify-between text-slate-400">
                  <span>{t('citizen.latitude')}:</span>
                  <span className="text-cyan-400 font-bold">{location[0].toFixed(5)}</span>
                </div>
                <div className="flex justify-between text-slate-400">
                  <span>{t('citizen.longitude')}:</span>
                  <span className="text-cyan-400 font-bold">{location[1].toFixed(5)}</span>
                </div>
                <div className="flex justify-between text-slate-400 pt-1 border-t border-slate-800">
                  <span>{t('citizen.address')}:</span>
                  <span className="text-slate-200 text-right truncate max-w-[200px]">{address}</span>
                </div>
              </div>

            </div>
          </div>

        </div>
      )}

      {/* AI ANALYSIS POST-SUBMISSION MODAL */}
      {recentSubmission && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-md flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-cyan-500/50 rounded-2xl max-w-2xl w-full p-6 sm:p-8 space-y-6 shadow-2xl shadow-cyan-950/50 animate-fade-in">
            
            {/* Header */}
            <div className="flex items-start justify-between border-b border-slate-800 pb-4">
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-lg bg-emerald-500/20 border border-emerald-500/40 flex items-center justify-center">
                    <CheckCircle2 className="w-5 h-5 text-emerald-400" />
                  </div>
                  <div>
                    <div className="flex items-center gap-3">
                      <h3 className="text-xl font-bold text-white font-mono">
                        {t('aiAnalysis.submittedSuccess')}
                      </h3>
                      {/* Text to speech for confirmation */}
                      <TextToSpeechButton
                        text={`${t('aiAnalysis.submittedSuccess')}. ${t('aiAnalysis.complaintId')} ${recentSubmission.data?.id}. ${recentSubmission.aiAnalysis?.detectedIssue}.`}
                      />
                    </div>
                    <p className="text-xs text-slate-400 font-mono">
                      {t('aiAnalysis.complaintId')} <span className="text-cyan-400 font-bold text-sm">{recentSubmission.data?.id}</span>
                    </p>
                  </div>
                </div>
              </div>
              <button
                onClick={() => setRecentSubmission(null)}
                className="text-slate-400 hover:text-white text-lg font-bold px-2 py-1"
              >
                ✕
              </button>
            </div>

            {/* AI Analysis Stage Card */}
            <div className="rounded-xl bg-slate-950 border border-slate-800 p-5 space-y-4">
              <div className="flex items-center justify-between border-b border-slate-800/80 pb-3">
                <div className="flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-cyan-400 animate-pulse" />
                  <span className="text-xs font-mono font-bold uppercase text-cyan-300 tracking-wider">
                    {t('aiAnalysis.title')}
                  </span>
                </div>
                <span className="text-[10px] font-mono text-slate-400 bg-slate-900 px-2 py-0.5 rounded border border-slate-700">
                  {t('aiAnalysis.engine')}
                </span>
              </div>

              {/* Visual Breakdown */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <span className="text-xs text-slate-400">{t('aiAnalysis.detectedDefect')}</span>
                  <div className="text-sm font-bold text-white">
                    {recentSubmission.aiAnalysis?.detectedIssue}
                  </div>
                  <div className="text-xs text-cyan-400 font-mono">
                    {t('aiAnalysis.confidence')} {recentSubmission.aiAnalysis?.confidence}%
                  </div>
                </div>

                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-xs text-slate-400">{t('aiAnalysis.severity')}</span>
                    <SeverityBadge severity={recentSubmission.aiAnalysis?.severity} />
                  </div>
                  <RiskScoreBar score={recentSubmission.aiAnalysis?.riskScore} />
                </div>
              </div>

              {/* AI Reasoning Text with Text-To-Speech button */}
              <div className="p-3 rounded-lg bg-slate-900/90 border border-slate-800 text-xs text-slate-300 leading-relaxed flex items-start justify-between gap-2">
                <div>
                  <strong>{t('aiAnalysis.reasoning')}</strong> {recentSubmission.aiAnalysis?.reasoning}
                </div>
                <TextToSpeechButton
                  text={recentSubmission.aiAnalysis?.reasoning}
                  size="sm"
                />
              </div>

              {/* Duplicate Detection Alert If Triggered */}
              {recentSubmission.duplicateCheck?.isDuplicate && (
                <div className="p-3.5 rounded-xl bg-amber-950/60 border border-amber-600/70 text-amber-200 text-xs space-y-1">
                  <div className="flex items-center gap-1.5 font-bold font-mono text-amber-400">
                    <Copy className="w-4 h-4" />
                    {t('aiAnalysis.duplicateTitle')}
                  </div>
                  <p>
                    {recentSubmission.duplicateCheck.reason}
                  </p>
                  <p className="text-[11px] text-amber-300/80">
                    {t('aiAnalysis.duplicateNotice', {
                      id: recentSubmission.duplicateCheck.possibleDuplicateId,
                      distance: recentSubmission.duplicateCheck.distanceMeters
                    })}
                  </p>
                </div>
              )}

              {/* Department Auto-Routing */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2 text-xs font-mono">
                <div className="bg-slate-900 p-2.5 rounded-lg border border-slate-800">
                  <span className="text-slate-400 block text-[10px]">{t('aiAnalysis.assignedDept')}</span>
                  <span className="text-white font-bold">{recentSubmission.aiAnalysis?.recommendedDepartment}</span>
                </div>
                <div className="bg-slate-900 p-2.5 rounded-lg border border-slate-800">
                  <span className="text-slate-400 block text-[10px]">{t('aiAnalysis.autoPriority')}</span>
                  <span className="text-cyan-400 font-bold">{recentSubmission.aiAnalysis?.priority}</span>
                </div>
                <div className="bg-slate-900 p-2.5 rounded-lg border border-slate-800">
                  <span className="text-slate-400 block text-[10px]">{t('aiAnalysis.slaWindow')}</span>
                  <span className="text-amber-400 font-bold">
                    {recentSubmission.aiAnalysis?.severity === 'Critical' ? '12 Hours Max' : recentSubmission.aiAnalysis?.severity === 'High' ? '24 Hours Max' : '48 Hours'}
                  </span>
                </div>
              </div>

            </div>

            {/* Actions */}
            <div className="flex justify-end gap-3">
              <button
                onClick={() => {
                  setRecentSubmission(null);
                  setActiveTab('track');
                }}
                className="px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-semibold text-xs transition-colors"
              >
                {t('aiAnalysis.trackNow')}
              </button>
            </div>

          </div>
        </div>
      )}

      {/* TAB 2: TRACK REPORTS */}
      {activeTab === 'track' && (
        <div className="space-y-6">
          
          {/* Search Box */}
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4 bg-slate-900/80 p-4 rounded-xl border border-slate-800">
            <div className="relative w-full sm:w-80">
              <input
                type="text"
                placeholder={t('citizen.searchPlaceholder')}
                value={searchId}
                onChange={(e) => setSearchId(e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-blue-500"
              />
            </div>
            <span className="text-xs text-slate-400 font-mono">
              {t('citizen.registeredReports', { count: filteredTrackComplaints.length })}
            </span>
          </div>

          {/* Complaint Cards Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredTrackComplaints.length === 0 ? (
              <div className="col-span-full p-12 text-center text-slate-500 text-sm font-mono">
                {t('citizen.noReports')}
              </div>
            ) : (
              filteredTrackComplaints.map((c) => (
                <div
                  key={c.id}
                  className="rounded-2xl bg-slate-900 border border-slate-800 hover:border-slate-700 transition-all p-5 space-y-4 shadow-lg flex flex-col justify-between"
                >
                  <div className="space-y-3">
                    
                    {/* Card Header */}
                    <div className="flex items-center justify-between">
                      <span className="font-mono font-bold text-sm text-cyan-400">{c.id}</span>
                      <StatusBadge status={c.status} isEscalated={c.escalated} size="sm" />
                    </div>

                    {/* Thumbnail & Badges */}
                    <div className="relative h-40 rounded-xl overflow-hidden bg-slate-950 border border-slate-800">
                      <img src={c.imageUrl} alt={c.issueType} className="w-full h-full object-cover" />
                      <div className="absolute top-2 left-2">
                        <SeverityBadge severity={c.severity} size="sm" />
                      </div>
                      {c.possibleDuplicate && (
                        <div className="absolute top-2 right-2 bg-amber-900/90 text-amber-200 border border-amber-600 text-[10px] font-mono px-2 py-0.5 rounded shadow">
                          {t('aiAnalysis.duplicateTitle')}
                        </div>
                      )}
                    </div>

                    {/* Defect Info */}
                    <div>
                      <div className="flex items-center justify-between gap-2">
                        <h4 className="text-sm font-bold text-white line-clamp-1">{c.aiDetectedIssue || c.issueType}</h4>
                        <TextToSpeechButton text={`${c.aiDetectedIssue || c.issueType}. ${c.description}`} size="sm" />
                      </div>
                      <p className="text-xs text-slate-400 line-clamp-2 mt-1">{c.description}</p>
                    </div>

                    {/* Location & Department */}
                    <div className="space-y-1 text-xs text-slate-400 font-mono">
                      <div className="flex items-center gap-1">
                        <MapPin className="w-3.5 h-3.5 text-slate-500 shrink-0" />
                        <span className="truncate">{c.address}</span>
                      </div>
                      <div className="flex items-center justify-between pt-1">
                        <span className="text-slate-500">{t('officer.tableDept')}:</span>
                        <span className="text-slate-300 font-medium truncate max-w-[180px]">{c.department}</span>
                      </div>
                    </div>

                    {/* Risk Score */}
                    <RiskScoreBar score={c.riskScore} />

                    {/* SLA Countdown */}
                    <div className="flex items-center justify-between pt-2 border-t border-slate-800 text-xs font-mono">
                      <span className="text-slate-500">{t('aiAnalysis.slaWindow')}:</span>
                      <SlaCountdownBadge
                        deadline={c.deadline}
                        status={c.status}
                        isOverdue={c.isOverdue}
                        timeRemaining={c.timeRemaining}
                      />
                    </div>

                  </div>

                  {/* Micro Timeline */}
                  <div className="pt-2 border-t border-slate-800">
                    <div className="text-[10px] font-mono text-slate-500 mb-1">{t('officer.timelineTitle')}:</div>
                    <div className="flex items-center gap-1">
                      {['Submitted', 'Assigned', 'In Progress', 'Resolved'].map((st, i) => {
                        const isDone =
                          c.status === 'Resolved' ||
                          (st === 'In Progress' && (c.status === 'In Progress' || c.status === 'Verification Pending')) ||
                          (st === 'Assigned' && (c.status === 'Assigned' || c.status === 'In Progress' || c.status === 'Verification Pending')) ||
                          st === 'Submitted';
                        return (
                          <React.Fragment key={st}>
                            <div
                              className={`w-3 h-3 rounded-full flex items-center justify-center text-[8px] font-bold ${
                                isDone ? 'bg-emerald-500 text-slate-950' : 'bg-slate-800 text-slate-500'
                              }`}
                            >
                              ✓
                            </div>
                            {i < 3 && <div className={`flex-1 h-0.5 ${isDone ? 'bg-emerald-500/60' : 'bg-slate-800'}`} />}
                          </React.Fragment>
                        );
                      })}
                    </div>
                  </div>

                </div>
              ))
            )}
          </div>

        </div>
      )}

    </div>
  );
}
