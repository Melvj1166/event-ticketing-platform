import { useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { eventService } from '../services/eventService';

export default function CreateEvent() {
  const { user, isAuthenticated } = useAuth();
  const navigate = useNavigate();
  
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

  // Redirect if not organizer
  if (!isAuthenticated || user?.role !== 'organizer') {
    navigate('/');
    return null;
  }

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

  const handleDragOver = (e) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = (e) => {
    e.preventDefault();
    setIsDragging(false);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files?.[0];
    if (file) {
       if (!file.type.startsWith('image/')) {
        setError('Please drop an image file (JPEG, PNG, etc).');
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
      // Create date format expected by backend
      const dateObj = new Date(formData.event_date);
      const isoDate = dateObj.toISOString();
      
      // Use FormData to send file uploads
      const data = new FormData();
      Object.keys(formData).forEach(key => {
          data.append(key, formData[key]);
      });
      data.set('event_date', isoDate);
      if (imageFile) {
        data.append('image', imageFile);
      }
      
      const response = await eventService.createEvent(data);
      navigate(`/event/${response.data.id}`);
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to create event. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto py-12 px-4 sm:px-6 lg:px-8">
      {/* Header Section */}
      <div className="text-center mb-12">
        <h1 className="text-4xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-primary-600 to-primary-400 mb-4 tracking-tight">
          Create New Event
        </h1>
        <p className="text-lg text-gray-400 max-w-2xl mx-auto">
          Host your next big experience. Fill out the details below to publish your event to thousands of attendees.
        </p>
      </div>

      {/* Main Form Card with Glassmorphism */}
      <div className="bg-white/5 backdrop-blur-xl rounded-3xl shadow-2xl border border-white/10 overflow-hidden transition-all duration-300">
        <div className="p-8 sm:p-12">
          
          {error && (
            <div className="mb-8 p-4 bg-red-900/20 border border-red-500/30 rounded-2xl text-red-200 flex items-center animate-pulse backdrop-blur-md">
              <svg className="w-5 h-5 mr-3 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
              </svg>
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-8">
            
            {/* Split Grid for Basic Info */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              
              {/* Event Title */}
              <div className="space-y-2 group">
                <label htmlFor="title" className="text-sm font-semibold text-gray-300 tracking-wide">Event Title <span className="text-red-500">*</span></label>
                <div className="relative">
                  <input
                    type="text"
                    id="title"
                    name="title"
                    required
                    value={formData.title}
                    onChange={handleChange}
                    className="w-full px-5 py-3.5 bg-white/5 border focus:border-transparent border-white/10 rounded-xl focus:bg-white/10 focus:ring-2 focus:ring-primary-500 transition-all duration-200 outline-none text-white placeholder:text-gray-500 font-medium"
                    placeholder="e.g. Summer Music Festival 2026"
                  />
                  <div className="absolute inset-y-0 right-0 flex items-center pr-4 pointer-events-none text-gray-500 group-focus-within:text-primary-500 transition-colors">
                     <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"></path></svg>
                  </div>
                </div>
              </div>

              {/* Event Category */}
              <div className="space-y-2 group">
                <label htmlFor="category" className="text-sm font-semibold text-gray-300 tracking-wide">Category</label>
                <div className="relative">
                  <select
                    id="category"
                    name="category"
                    value={formData.category}
                    onChange={handleChange}
                    className="w-full px-5 py-3.5 bg-white/5 border focus:border-transparent border-white/10 rounded-xl focus:bg-white/10 focus:ring-2 focus:ring-primary-500 transition-all duration-200 outline-none text-white font-medium appearance-none cursor-pointer"
                  >
                    <option value="music">Music</option>
                    <option value="tech">Technology</option>
                    <option value="sports">Sports</option>
                    <option value="entertainment">Entertainment</option>
                    <option value="art">Art & Culture</option>
                    <option value="food">Food & Drink</option>
                  </select>
                  <div className="absolute inset-y-0 right-0 flex items-center pr-4 pointer-events-none text-gray-500 group-focus-within:text-primary-500 transition-colors">
                    <svg className="w-5 h-5 pointer-events-none" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7"></path></svg>
                  </div>
                </div>
              </div>

            </div>

            {/* Full Width Info */}
            <div className="space-y-2">
              <label htmlFor="description" className="text-sm font-semibold text-gray-300 tracking-wide">Description <span className="text-red-500">*</span></label>
              <textarea
                id="description"
                name="description"
                required
                rows="4"
                value={formData.description}
                onChange={handleChange}
                className="w-full px-5 py-4 bg-white/5 border focus:border-transparent border-white/10 rounded-xl focus:bg-white/10 focus:ring-2 focus:ring-primary-500 transition-all duration-200 outline-none text-white placeholder:text-gray-500 font-medium resize-none"
                placeholder="Give attendees an immersive preview of what they can expect..."
              ></textarea>
            </div>

            <div className="space-y-2 group">
              <label htmlFor="location" className="text-sm font-semibold text-gray-300 tracking-wide">Location <span className="text-red-500">*</span></label>
              <div className="relative">
                 <input
                  type="text"
                  id="location"
                  name="location"
                  required
                  value={formData.location}
                  onChange={handleChange}
                  className="w-full px-5 py-3.5 pl-12 bg-white/5 border focus:border-transparent border-white/10 rounded-xl focus:bg-white/10 focus:ring-2 focus:ring-primary-500 transition-all duration-200 outline-none text-white placeholder:text-gray-500 font-medium"
                  placeholder="e.g. Central Park, New York"
                 />
                 <div className="absolute inset-y-0 left-0 flex items-center pl-4 pointer-events-none text-gray-500 group-focus-within:text-primary-500 transition-colors">
                   <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"></path><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z"></path></svg>
                 </div>
              </div>
            </div>

            {/* Split Grid for Dates and Pricing */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              
              <div className="space-y-2 group">
                <label htmlFor="event_date" className="text-sm font-semibold text-gray-300 tracking-wide">Date & Time <span className="text-red-500">*</span></label>
                <div className="relative">
                  <input
                    type="datetime-local"
                    id="event_date"
                    name="event_date"
                    required
                    value={formData.event_date}
                    onChange={handleChange}
                    className="w-full px-5 py-3.5 bg-white/5 border focus:border-transparent border-white/10 rounded-xl focus:bg-white/10 focus:ring-2 focus:ring-primary-500 transition-all duration-200 outline-none text-white font-medium [color-scheme:dark]"
                  />
                </div>
              </div>

              <div className="space-y-2 group">
                <label htmlFor="total_tickets" className="text-sm font-semibold text-gray-300 tracking-wide">Total Capacity <span className="text-red-500">*</span></label>
                <div className="relative">
                  <input
                    type="number"
                    id="total_tickets"
                    name="total_tickets"
                    required
                    min="1"
                    value={formData.total_tickets}
                    onChange={handleChange}
                    className="w-full px-5 py-3.5 pl-12 bg-white/5 border focus:border-transparent border-white/10 rounded-xl focus:bg-white/10 focus:ring-2 focus:ring-primary-500 transition-all duration-200 outline-none text-white placeholder:text-gray-500 font-medium"
                    placeholder="500"
                  />
                   <div className="absolute inset-y-0 left-0 flex items-center pl-4 pointer-events-none text-gray-500 group-focus-within:text-primary-500 transition-colors">
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 5v2m0 4v2m0 4v2M5 5a2 2 0 00-2 2v3a2 2 0 110 4v3a2 2 0 002 2h14a2 2 0 002-2v-3a2 2 0 110-4V7a2 2 0 00-2-2H5z"></path></svg>
                  </div>
                </div>
              </div>

              <div className="space-y-2 group">
                <label htmlFor="price" className="text-sm font-semibold text-gray-300 tracking-wide">Ticket Price ($) <span className="text-red-500">*</span></label>
                <div className="relative">
                  <input
                    type="number"
                    id="price"
                    name="price"
                    required
                    step="0.01"
                    min="0"
                    value={formData.price}
                    onChange={handleChange}
                    className="w-full px-5 py-3.5 pl-12 bg-white/5 border focus:border-transparent border-white/10 rounded-xl focus:bg-white/10 focus:ring-2 focus:ring-primary-500 transition-all duration-200 outline-none text-white placeholder:text-gray-500 font-medium"
                    placeholder="25.00"
                  />
                  <div className="absolute inset-y-0 left-0 flex items-center pl-4 pointer-events-none text-gray-500 group-focus-within:text-primary-500 transition-colors">
                    <span className="text-lg font-bold">$</span>
                  </div>
                </div>
              </div>

            </div>

            {/* Drag and Drop Image Zone */}
            <div className="space-y-2">
              <label className="text-sm font-semibold text-gray-300 tracking-wide block">Event Cover Photo</label>
              <div 
                className={`relative group rounded-2xl border-2 border-dashed transition-all duration-300 overflow-hidden flex flex-col items-center justify-center p-8 text-center cursor-pointer 
                  ${isDragging ? 'border-primary-500 bg-primary-900/20' : 'border-white/10 bg-white/5 hover:border-primary-400 hover:bg-white/10'} 
                  ${imagePreview ? 'border-none p-0 bg-transparent' : ''}`}
                onDragOver={handleDragOver}
                onDragLeave={handleDragLeave}
                onDrop={handleDrop}
                onClick={() => !imagePreview && fileInputRef.current?.click()}
              >
                {imagePreview ? (
                  <div className="relative w-full aspect-video rounded-2xl overflow-hidden group">
                     <img src={imagePreview} alt="Preview" className="w-full h-full object-cover" />
                     <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center backdrop-blur-sm">
                       <button
                         type="button"
                         onClick={(e) => { e.stopPropagation(); removeImage(); }}
                         className="bg-white/20 hover:bg-red-500 text-white p-3 rounded-full transition-colors backdrop-blur-md shadow-lg"
                       >
                         <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>
                       </button>
                     </div>
                  </div>
                ) : (
                  <>
                     <div className={`p-4 rounded-full mb-4 transition-colors ${isDragging ? 'bg-primary-900/40 text-primary-400' : 'bg-white/5 text-gray-400 group-hover:bg-primary-900/20 group-hover:text-primary-400'}`}>
                        <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12" /></svg>
                     </div>
                     <p className="text-base font-semibold text-gray-300 mb-1">
                       Drag and drop an image, or <span className="text-primary-500">browse</span>
                     </p>
                     <p className="text-sm text-gray-500">Supports JPG, PNG, WEBP (Max 5MB)</p>
                  </>
                )}
                
                <input 
                  type="file" 
                  ref={fileInputRef} 
                  onChange={handleImageChange} 
                  accept="image/png, image/jpeg, image/gif, image/webp"
                  className="hidden" 
                />
              </div>
            </div>

            {/* Submit Button */}
            <div className="pt-6 border-t border-white/10">
              <button
                type="submit"
                disabled={loading}
                className="w-full relative group overflow-hidden bg-primary-600 hover:bg-primary-700 text-white font-bold py-4 px-8 rounded-xl transition-all duration-300 transform active:scale-[0.98] disabled:opacity-70 disabled:cursor-not-allowed disabled:transform-none shadow-[0_0_20px_rgba(220,38,38,0.3)] hover:shadow-[0_0_30px_rgba(220,38,38,0.5)]"
              >
                {/* Button micro-animation overlay */}
                <span className="absolute inset-0 w-full h-full bg-gradient-to-r from-transparent via-white/20 to-transparent -translate-x-full group-hover:animate-[shimmer_1.5s_infinite]"></span>
                
                <span className="relative flex items-center justify-center">
                  {loading ? (
                    <>
                      <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" fill="none" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                      </svg>
                      Publishing Event...
                    </>
                  ) : (
                    <>
                      <svg className="w-6 h-6 mr-2 -ml-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 6v6m0 0v6m0-6h6m-6 0H6"></path>
                      </svg>
                      Publish New Event
                    </>
                  )}
                </span>
              </button>
            </div>
            
          </form>
        </div>
      </div>
    </div>
  );
}
