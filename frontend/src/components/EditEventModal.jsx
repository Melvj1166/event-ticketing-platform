import { useState, useRef, useEffect } from 'react';

export default function EditEventModal({ event, isOpen, onClose, onSave }) {
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    location: '',
    event_date: '',
    total_tickets: '',
    price: '',
    category: 'music',
  });
  
  const [imageFile, setImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState(null);
  const [isDragging, setIsDragging] = useState(false);
  const fileInputRef = useRef(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (isOpen && event) {
      // Format date for datetime-local input
      const dateForInput = event.event_date 
        ? new Date(event.event_date).toISOString().slice(0, 16) 
        : '';

      setFormData({
        title: event.title || '',
        description: event.description || '',
        location: event.location || '',
        event_date: dateForInput,
        total_tickets: event.total_tickets || '',
        price: event.price || '',
        category: event.category || 'music',
      });
      
      // Reset image state when opened
      setImageFile(null);
      setImagePreview(event.image_url || null);
      setError('');
    }
  }, [isOpen, event]);

  if (!isOpen) return null;

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: name === 'total_tickets' || name === 'price' ? Number(value) : value
    }));
  };

  const handleImageChange = (e) => {
    const file = e.target.files?.[0];
    if (file) {
      if (!file.type.startsWith('image/')) {
        setError('Please upload an image file (JPEG, PNG, etc).');
        return;
      }
      setImageFile(file);
      setImagePreview(URL.createObjectURL(file));
      setError('');
    }
  };

  const handleDragOver = (e) => { e.preventDefault(); setIsDragging(true); };
  const handleDragLeave = (e) => { e.preventDefault(); setIsDragging(false); };
  const handleDrop = (e) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files?.[0];
    if (file) {
       if (!file.type.startsWith('image/')) {
        setError('Please drop an image file.');
        return;
      }
      setImageFile(file);
      setImagePreview(URL.createObjectURL(file));
      setError('');
    }
  };
  
  const removeImage = () => {
    setImageFile(null);
    setImagePreview(null);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const dateObj = new Date(formData.event_date);
      const isoDate = dateObj.toISOString();
      
      const payload = {
        title: formData.title,
        description: formData.description,
        location: formData.location,
        event_date: isoDate,
        total_tickets: formData.total_tickets,
        price: formData.price,
        category: formData.category
      };
      
      // In this version, we will only submit JSON for editing since backend update_event expects JSON.
      // If the backend was updated to support form-data for editing, we could append imageFile.
      // We will preserve the existing image behavior per the PUT method.
      
      await onSave(payload);
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to update event.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6">
      {/* Backdrop */}
      <div 
        className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm transition-opacity" 
        onClick={onClose}
      ></div>

      {/* Modal Content */}
      <div className="relative w-full max-w-4xl bg-white/5 backdrop-blur-xl border border-white/10 rounded-3xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
        
        {/* Header */}
        <div className="px-8 py-6 border-b border-white/10 flex justify-between items-center bg-white/5">
          <div>
            <h2 className="text-2xl font-bold text-white">Edit Event</h2>
            <p className="text-sm text-gray-400 mt-1">Make changes to "{event.title}"</p>
          </div>
          <button 
            onClick={onClose}
            className="p-2 text-gray-400 hover:text-white hover:bg-white/10 rounded-full transition-colors"
          >
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12"></path></svg>
          </button>
        </div>

        {/* Scrollable Form Body */}
        <div className="p-8 overflow-y-auto w-full flex-grow custom-scrollbar">
          {error && (
            <div className="mb-6 p-4 bg-red-900/20 border border-red-500/30 rounded-xl text-red-200 flex items-center">
              <svg className="w-5 h-5 mr-3 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" /></svg>
              {error}
            </div>
          )}

          <form id="edit-event-form" onSubmit={handleSubmit} className="space-y-8">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              
              {/* Event Title */}
              <div className="space-y-2 group">
                <label htmlFor="edit_title" className="text-sm font-semibold text-gray-300 tracking-wide">Event Title <span className="text-red-500">*</span></label>
                <input
                  type="text"
                  id="edit_title"
                  name="title"
                  required
                  value={formData.title}
                  onChange={handleChange}
                  className="w-full px-5 py-3.5 bg-white/5 border border-white/10 rounded-xl focus:border-transparent focus:bg-white/10 focus:ring-2 focus:ring-primary-500 outline-none text-white font-medium"
                />
              </div>

              {/* Event Category */}
              <div className="space-y-2 group">
                <label htmlFor="edit_category" className="text-sm font-semibold text-gray-300 tracking-wide">Category</label>
                <select
                  id="edit_category"
                  name="category"
                  value={formData.category}
                  onChange={handleChange}
                  className="w-full px-5 py-3.5 bg-white/5 border border-white/10 rounded-xl focus:border-transparent focus:bg-white/10 focus:ring-2 focus:ring-primary-500 outline-none text-white font-medium appearance-none cursor-pointer"
                >
                  <option value="music">Music</option>
                  <option value="tech">Technology</option>
                  <option value="sports">Sports</option>
                  <option value="entertainment">Entertainment</option>
                  <option value="art">Art & Culture</option>
                  <option value="food">Food & Drink</option>
                </select>
              </div>

            </div>

            <div className="space-y-2">
              <label htmlFor="edit_description" className="text-sm font-semibold text-gray-300 tracking-wide">Description <span className="text-red-500">*</span></label>
              <textarea
                id="edit_description"
                name="description"
                required
                rows="4"
                value={formData.description}
                onChange={handleChange}
                className="w-full px-5 py-4 bg-white/5 border border-white/10 rounded-xl focus:border-transparent focus:bg-white/10 focus:ring-2 focus:ring-primary-500 outline-none text-white font-medium resize-none"
              ></textarea>
            </div>

            <div className="space-y-2 group">
              <label htmlFor="edit_location" className="text-sm font-semibold text-gray-300 tracking-wide">Location <span className="text-red-500">*</span></label>
              <input
                type="text"
                id="edit_location"
                name="location"
                required
                value={formData.location}
                onChange={handleChange}
                className="w-full px-5 py-3.5 bg-white/5 border border-white/10 rounded-xl focus:border-transparent focus:bg-white/10 focus:ring-2 focus:ring-primary-500 outline-none text-white font-medium"
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              
              <div className="space-y-2 group">
                <label htmlFor="edit_event_date" className="text-sm font-semibold text-gray-300 tracking-wide">Date & Time <span className="text-red-500">*</span></label>
                <input
                  type="datetime-local"
                  id="edit_event_date"
                  name="event_date"
                  required
                  value={formData.event_date}
                  onChange={handleChange}
                  className="w-full px-5 py-3.5 bg-white/5 border border-white/10 rounded-xl focus:border-transparent focus:bg-white/10 focus:ring-2 focus:ring-primary-500 outline-none text-white font-medium [color-scheme:dark]"
                />
              </div>

              <div className="space-y-2 group">
                <label htmlFor="edit_total_tickets" className="text-sm font-semibold text-gray-300 tracking-wide">Total Capacity <span className="text-red-500">*</span></label>
                <input
                  type="number"
                  id="edit_total_tickets"
                  name="total_tickets"
                  required
                  min={event.total_tickets} 
                  value={formData.total_tickets}
                  onChange={handleChange}
                  className="w-full px-5 py-3.5 bg-white/5 border border-white/10 rounded-xl focus:border-transparent focus:bg-white/10 focus:ring-2 focus:ring-primary-500 outline-none text-white font-medium"
                  placeholder="Only increasing allowed"
                />
                <p className="text-xs text-gray-500 mt-1">Cannot reduce total tickets.</p>
              </div>

              <div className="space-y-2 group">
                <label htmlFor="edit_price" className="text-sm font-semibold text-gray-300 tracking-wide">Ticket Price ($) <span className="text-red-500">*</span></label>
                <input
                  type="number"
                  id="edit_price"
                  name="price"
                  required
                  step="0.01"
                  min="0"
                  value={formData.price}
                  onChange={handleChange}
                  className="w-full px-5 py-3.5 bg-white/5 border border-white/10 rounded-xl focus:border-transparent focus:bg-white/10 focus:ring-2 focus:ring-primary-500 outline-none text-white font-medium"
                />
              </div>
            </div>
            
            <p className="text-sm text-gray-500 italic border-t border-white/10 pt-4">Note: Image uploads are currently supported during creation only. To update the image, please contact support or recreate the event.</p>
          </form>
        </div>

        {/* Footer actions */}
        <div className="px-8 py-5 border-t border-white/10 flex justify-end gap-3 bg-white/5">
          <button
            type="button"
            onClick={onClose}
            className="px-6 py-2.5 rounded-xl font-semibold text-gray-300 bg-white/5 border border-white/10 hover:bg-white/10 transition-colors"
          >
            Cancel
          </button>
          <button
            form="edit-event-form"
            type="submit"
            disabled={loading}
            className="px-6 py-2.5 rounded-xl font-semibold text-white bg-primary-600 hover:bg-primary-700 transition-colors disabled:opacity-70 disabled:cursor-not-allowed flex items-center shadow-[0_0_15px_rgba(220,38,38,0.3)]"
          >
            {loading ? (
              <>
                <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-white" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
                Saving...
              </>
            ) : "Save Changes"}
          </button>
        </div>
      </div>
    </div>
  );
}
