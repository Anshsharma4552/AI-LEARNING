import React, { useRef, useState } from "react";
import {
  Camera,
  User,
  Mail,
  Lock,
  Save,
  Shield,
} from "lucide-react";
import toast from "react-hot-toast";
import { useAuth } from "../../context/AuthContext";

const ProfilePage = () => {
  const { user } = useAuth();

  const fileInputRef = useRef(null);

  const [username, setUsername] = useState(user?.username || "");
  const [email, setEmail] = useState(user?.email || "");
  const [oldPassword, setOldPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");

  const [preview, setPreview] = useState(
    user?.profilePicture || null
  );

  const handleImageChange = (e) => {
    const file = e.target.files[0];

    if (!file) return;

    setPreview(URL.createObjectURL(file));

    toast.success("Profile picture selected.");
  };

  const handleSave = () => {
    // call your profile update api here

    toast.success("Profile updated successfully.");
  };

  return (
    <div className="min-h-screen bg-slate-50 p-6">
      <div className="max-w-5xl mx-auto">

        <div className="bg-white/80 backdrop-blur-xl border border-slate-200/60 rounded-3xl shadow-xl shadow-slate-200/50 overflow-hidden">

          {/* Header */}

          <div className="bg-gradient-to-r from-emerald-500 to-emerald-600 px-10 py-12">

            <div className="flex flex-col md:flex-row items-center gap-8">

              <div className="relative">

                {preview ? (
                  <img
                    src={preview}
                    alt=""
                    className="w-36 h-36 rounded-full object-cover border-4 border-white shadow-xl"
                  />
                ) : (
                  <div className="w-36 h-36 rounded-full bg-white flex items-center justify-center border-4 border-white shadow-xl">
                    <User className="w-16 h-16 text-emerald-600" />
                  </div>
                )}

                <button
                  onClick={() => fileInputRef.current.click()}
                  className="absolute bottom-2 right-2 w-11 h-11 rounded-full bg-white shadow-lg flex items-center justify-center hover:bg-slate-100"
                >
                  <Camera className="w-5 h-5 text-emerald-600" />
                </button>

                <input
                  type="file"
                  hidden
                  accept="image/*"
                  ref={fileInputRef}
                  onChange={handleImageChange}
                />
              </div>

              <div className="text-white text-center md:text-left">

                <h1 className="text-3xl font-bold">
                  {username || "User"}
                </h1>

                <p className="opacity-90 mt-2">
                  {email}
                </p>

              </div>

            </div>

          </div>

          {/* Body */}

          <div className="p-8">

            <div className="grid md:grid-cols-2 gap-6">

              <div>

                <label className="block mb-2 font-medium text-slate-700">
                  Username
                </label>

                <div className="relative">

                  <User className="absolute left-4 top-4 w-5 h-5 text-slate-400"/>

                  <input
                    value={username}
                    onChange={(e)=>setUsername(e.target.value)}
                    className="w-full pl-12 pr-4 py-3 rounded-xl border border-slate-300 focus:ring-2 focus:ring-emerald-500 outline-none"
                  />

                </div>

              </div>

              <div>

                <label className="block mb-2 font-medium text-slate-700">
                  Email
                </label>

                <div className="relative">

                  <Mail className="absolute left-4 top-4 w-5 h-5 text-slate-400"/>

                  <input
                    value={email}
                    onChange={(e)=>setEmail(e.target.value)}
                    className="w-full pl-12 pr-4 py-3 rounded-xl border border-slate-300 focus:ring-2 focus:ring-emerald-500 outline-none"
                  />

                </div>

              </div>

            </div>

            <div className="border-t border-slate-200 mt-10 pt-10">

              <div className="flex items-center gap-3 mb-6">

                <Shield className="text-emerald-600"/>

                <h2 className="text-xl font-semibold">
                  Change Password
                </h2>

              </div>

              <div className="grid md:grid-cols-2 gap-6">

                <div>

                  <label className="block mb-2 font-medium text-slate-700">
                    Current Password
                  </label>

                  <div className="relative">

                    <Lock className="absolute left-4 top-4 w-5 h-5 text-slate-400"/>

                    <input
                      type="password"
                      value={oldPassword}
                      onChange={(e)=>setOldPassword(e.target.value)}
                      className="w-full pl-12 pr-4 py-3 rounded-xl border border-slate-300 focus:ring-2 focus:ring-emerald-500 outline-none"
                    />

                  </div>

                </div>

                <div>

                  <label className="block mb-2 font-medium text-slate-700">
                    New Password
                  </label>

                  <div className="relative">

                    <Lock className="absolute left-4 top-4 w-5 h-5 text-slate-400"/>

                    <input
                      type="password"
                      value={newPassword}
                      onChange={(e)=>setNewPassword(e.target.value)}
                      className="w-full pl-12 pr-4 py-3 rounded-xl border border-slate-300 focus:ring-2 focus:ring-emerald-500 outline-none"
                    />

                  </div>

                </div>

              </div>

            </div>

            <div className="flex justify-end mt-10">

              <button
                onClick={handleSave}
                className="flex items-center gap-2 px-7 py-3 rounded-xl bg-emerald-600 text-white font-semibold hover:bg-emerald-700 transition"
              >
                <Save className="w-5 h-5"/>
                Save Changes
              </button>

            </div>

          </div>

        </div>

      </div>
    </div>
  );
};

export default ProfilePage;