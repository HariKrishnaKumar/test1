import React from 'react'
import Hero from '../components/Hero'
import LatestCollection from '../components/LatestCollection'
import BestSeller from '../components/BestSeller'
import OurPolicy from '../components/OurPolicy'
import NewsletterBox from '../components/NewsletterBox'
import RecommendedProducts from '../components/RecommendedProducts.jsx' // CORRECTED: Added .jsx extension

const Home = () => {
  return (
    <div>
      <Hero />
      <RecommendedProducts/>
      <LatestCollection/>
      <BestSeller/>
      <OurPolicy/>
      <NewsletterBox/>
    </div>
  )
}

export default Home
