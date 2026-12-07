const AD_CAMPAIGN_IMAGES = {
  "Automotive": "https://res.cloudinary.com/tzzws40h/image/upload/f_auto,q_auto/v1796359279/digital-solution/assets/client/portfolio/ads/Automotive.png",
  "Beauty & Salon": "https://res.cloudinary.com/tzzws40h/image/upload/f_auto,q_auto/v1796359390/digital-solution/assets/client/portfolio/ads/Beauty-Salon-392a480f.png",
  "E-commerce": "https://res.cloudinary.com/tzzws40h/image/upload/f_auto,q_auto/v1796359279/digital-solution/assets/client/portfolio/ads/E-commerce.png",
  "Education": "https://res.cloudinary.com/tzzws40h/image/upload/f_auto,q_auto/v1796359280/digital-solution/assets/client/portfolio/ads/Education.png",
  "Events & Entertainment": "https://res.cloudinary.com/tzzws40h/image/upload/f_auto,q_auto/v1796359391/digital-solution/assets/client/portfolio/ads/Events-Entertainment-e6810c03.png",
  "Fashion & Clothing": "https://res.cloudinary.com/tzzws40h/image/upload/f_auto,q_auto/v1796359391/digital-solution/assets/client/portfolio/ads/Fashion-Clothing-84745de6.png",
  "Finance & Consulting": "https://res.cloudinary.com/tzzws40h/image/upload/f_auto,q_auto/v1796359391/digital-solution/assets/client/portfolio/ads/Finance-Consulting-309795db.png",
  "Fitness & Gym": "https://res.cloudinary.com/tzzws40h/image/upload/f_auto,q_auto/v1796359391/digital-solution/assets/client/portfolio/ads/Fitness-Gym-9298fd61.png",
  "Healthcare": "https://res.cloudinary.com/tzzws40h/image/upload/f_auto,q_auto/v1796359280/digital-solution/assets/client/portfolio/ads/Healthcare.png",
  "Home Services": "https://res.cloudinary.com/tzzws40h/image/upload/f_auto,q_auto/v1796359392/digital-solution/assets/client/portfolio/ads/Home-Services-9ff614b2.png",
  "Interior Design": "https://res.cloudinary.com/tzzws40h/image/upload/f_auto,q_auto/v1796359392/digital-solution/assets/client/portfolio/ads/Interior-Design-434d776e.png",
  "Jewellery": "https://res.cloudinary.com/tzzws40h/image/upload/f_auto,q_auto/v1796359281/digital-solution/assets/client/portfolio/ads/Jewellery.png",
  "Real Estate": "https://res.cloudinary.com/tzzws40h/image/upload/f_auto,q_auto/v1796359392/digital-solution/assets/client/portfolio/ads/Real-Estate-4130f57e.png",
  "Restaurant & Café": "https://res.cloudinary.com/tzzws40h/image/upload/f_auto,q_auto/v1796359393/digital-solution/assets/client/portfolio/ads/Restaurant-Cafe-6dbcd7c1.png",
  "Technology & IT": "https://res.cloudinary.com/tzzws40h/image/upload/f_auto,q_auto/v1796359393/digital-solution/assets/client/portfolio/ads/Technology-IT-b697398f.png",
  "Travel & Tourism": "https://res.cloudinary.com/tzzws40h/image/upload/f_auto,q_auto/v1796359393/digital-solution/assets/client/portfolio/ads/Travel-Tourism-2d7c77e1.png"
};

const AD_CAMPAIGN_NAMES = [
  ["Automotive", "T"],
  ["Beauty & Salon", "W"],
  ["E-commerce", "F"],
  ["Education", "D"],
  ["Events & Entertainment", "E"],
  ["Fashion & Clothing", "A"],
  ["Finance & Consulting", "T"],
  ["Fitness & Gym", "W"],
  ["Healthcare", "W"],
  ["Home Services", "L"],
  ["Interior Design", "R"],
  ["Jewellery", "J"],
  ["Real Estate", "R"],
  ["Restaurant & Café", "F"],
  ["Technology & IT", "T"],
  ["Travel & Tourism", "T"],
];

export const adsCampaigns = AD_CAMPAIGN_NAMES.map(([name, category], index) => ({
  id: `ad-${String(index + 1).padStart(2, "0")}`,
  no: String(index + 1).padStart(2, "0"),
  name,
  summary: "Digital Ads & Campaigns",
  cat: category,
  type: "ads",
  image: AD_CAMPAIGN_IMAGES[name],
}));
