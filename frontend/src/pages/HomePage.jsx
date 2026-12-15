import FeaturedCategories from "../components/FeaturedCategories.jsx";
import FeaturedProducts from "../components/FeaturedProducts.jsx";
import HomeHero from "../components/HomeHero.jsx";
import PurchaseInfo from "../components/PurchaseInfo.jsx";

export default function HomePage() {
  return (
    <>
      <HomeHero />
      <FeaturedCategories />
      <FeaturedProducts />
      <PurchaseInfo />
    </>
  );
}
