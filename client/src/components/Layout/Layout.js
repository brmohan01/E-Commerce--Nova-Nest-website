import React from "react";
import Footer from "./Footer";
import Header from "./Header";

const Layout = ({ children, title = "NovaNest - Best Offers & Quality Products", description = "Ecommerce Store", keywords = "mern, react, node, express, mongodb" }) => {
  return (
    <>
      <Header />
      <main className="py-4">
        {children}
      </main>
      <Footer />
    </>
  );
};

export default Layout;
