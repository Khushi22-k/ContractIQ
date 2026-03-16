import React from "react";
import Navbar from "../components/Navbar.jsx";
import Footer from "../components/Footer.jsx";
import "./UploadContract.css";

function Profile() {
  return (
    <div className="profile-page">
      <Navbar />

      <main className="profile-main">
        <h2>My Profile</h2>
        <p>Welcome to your profile page.</p>
      </main>

      <Footer />
    </div>
  );
}

export default Profile;