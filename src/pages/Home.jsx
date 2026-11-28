
import React from "react";

 
import Offers from "../components/Offers";

import Header from "../components/Header";
import Hero from "../components/Hero";
import Categories from "../components/Categories";
import ProductSection from "../components/ProductSection";
import CustomerGallery from "../components/CustomerGallery";
import Footer from "../components/Footer";

export default function Home() {
  return (
    <>
      <Header />

      <main>
        <Hero />
        <Categories />
        <ProductSection />
        <Offers />
        <CustomerGallery />
       
      </main>

      <Footer />
    </>
  );
}
