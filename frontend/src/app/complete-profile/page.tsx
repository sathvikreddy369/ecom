"use client";

import { useState, useEffect } from "react";
import axios from "axios";
import { useRouter } from "next/navigation";
import Map, { Marker, NavigationControl, GeolocateControl } from "react-map-gl";
import "mapbox-gl/dist/mapbox-gl.css";

const MAPBOX_TOKEN = "pk.eyJ1Ijoic2F0aHZpa3JlZGR5IiwiYSI6ImNtZTZucDVscjE0OGcyanM5d2h0Z3oxbnIifQ.MffyhWjd5n3MsCzKUn64nQ"; // REPLACE THIS

export default function CompleteProfile() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  
  // Form State
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    houseNumber: "",
    street: "",
    city: "",
    pincode: "",
  });

  // Map State
  const [viewState, setViewState] = useState({
    latitude: 17.3850, // Default: Hyderabad
    longitude: 78.4867,
    zoom: 14
  });

  // 1. Get Current Location on Mount
  useEffect(() => {
    if ("geolocation" in navigator) {
      navigator.geolocation.getCurrentPosition((pos) => {
        setViewState({
          ...viewState,
          latitude: pos.coords.latitude,
          longitude: pos.coords.longitude
        });
      });
    }
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    const token = localStorage.getItem("token");

    try {
      // Send data to backend (We need to create this endpoint next)
      await axios.put("http://localhost:5001/api/auth/update-profile", {
        ...formData,
        latitude: viewState.latitude,
        longitude: viewState.longitude
      }, {
        headers: { Authorization: `Bearer ${token}` }
      });

      router.push("/"); // Go to Home after success
    } catch (error) {
      alert("Failed to update profile.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col md:flex-row">
      
      {/* LEFT: Map Section */}
      <div className="w-full md:w-1/2 h-64 md:h-screen relative">
        <Map
          {...viewState}
          onMove={evt => setViewState(evt.viewState)}
          style={{ width: "100%", height: "100%" }}
          mapStyle="mapbox://styles/mapbox/streets-v11"
          mapboxAccessToken={MAPBOX_TOKEN}
        >
          <GeolocateControl position="top-left" />
          <NavigationControl position="top-left" />
          <Marker 
            latitude={viewState.latitude} 
            longitude={viewState.longitude} 
            color="red"
            draggable
            onDragEnd={(e) => setViewState({...viewState, latitude: e.lngLat.lat, longitude: e.lngLat.lng})}
          />
        </Map>
        <div className="absolute bottom-4 left-4 bg-white p-2 rounded shadow text-sm">
          📍 Drag marker to set exact location
        </div>
      </div>

      {/* RIGHT: Form Section */}
      <div className="w-full md:w-1/2 p-8 md:p-12 overflow-y-auto">
        <h1 className="text-3xl font-bold mb-2 text-green-800">Welcome to Shaaka!</h1>
        <p className="text-gray-500 mb-8">Please complete your profile to continue.</p>

        <form onSubmit={handleSubmit} className="space-y-4 max-w-md">
          
          <div>
            <label className="text-sm font-semibold text-gray-700">Full Name</label>
            <input 
              required 
              type="text" 
              className="w-full border p-3 rounded-lg focus:ring-2 focus:ring-green-500 outline-none"
              placeholder="Sathvik Reddy"
              value={formData.name}
              onChange={e => setFormData({...formData, name: e.target.value})}
            />
          </div>

          <div>
            <label className="text-sm font-semibold text-gray-700">Email Address</label>
            <input 
              required 
              type="email" 
              className="w-full border p-3 rounded-lg focus:ring-2 focus:ring-green-500 outline-none"
              placeholder="sathvik@example.com"
              value={formData.email}
              onChange={e => setFormData({...formData, email: e.target.value})}
            />
          </div>

          <div className="pt-4 border-t">
            <h3 className="text-lg font-bold text-gray-800 mb-3">Delivery Address</h3>
            
            <div className="grid grid-cols-2 gap-4 mb-4">
               <input 
                required 
                type="text" 
                className="border p-3 rounded-lg w-full"
                placeholder="House No."
                value={formData.houseNumber}
                onChange={e => setFormData({...formData, houseNumber: e.target.value})}
              />
               <input 
                required 
                type="text" 
                className="border p-3 rounded-lg w-full"
                placeholder="Colony / Street"
                value={formData.street}
                onChange={e => setFormData({...formData, street: e.target.value})}
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
               <input 
                required 
                type="text" 
                className="border p-3 rounded-lg w-full"
                placeholder="City"
                value={formData.city}
                onChange={e => setFormData({...formData, city: e.target.value})}
              />
               <input 
                required 
                type="text" 
                className="border p-3 rounded-lg w-full"
                placeholder="Pincode"
                value={formData.pincode}
                onChange={e => setFormData({...formData, pincode: e.target.value})}
              />
            </div>
          </div>

          <button 
            type="submit" 
            disabled={loading}
            className="w-full bg-green-600 text-white font-bold py-4 rounded-lg hover:bg-green-700 transition shadow-lg mt-6"
          >
            {loading ? "Saving..." : "Save & Continue"}
          </button>
        </form>
      </div>
    </div>
  );
}