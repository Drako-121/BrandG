// News data
const newsData = {
    1: {
        title: "Gucci Unveils New Sustainable Collection",
        date: "November 18, 2026",
        image: "https://images.unsplash.com/photo-1594633312681-425c7b97ccd1?auto=format&q=75&w=800",
        text: "Gucci has announced its latest eco-friendly fashion line, featuring recycled materials and sustainable production methods. The collection will be available in stores starting December 2026.\n\nThe Italian luxury brand has committed to reducing its environmental impact by 50% by 2030. This new collection represents a significant step towards that goal, incorporating organic cotton, recycled polyester, and innovative plant-based leather alternatives.\n\nCreative Director Alessandro Michele stated: 'Fashion must evolve to meet the challenges of our time. This collection proves that luxury and sustainability can coexist beautifully.'\n\nThe collection includes ready-to-wear pieces, handbags, and accessories, all crafted with meticulous attention to detail while maintaining the brand's signature aesthetic."
    },
    2: {
        title: "Balenciaga's Revolutionary Streetwear Line",
        date: "November 15, 2026",
        image: "https://images.unsplash.com/photo-1552374196-1ab2a1c593e8?auto=format&q=75&w=800",
        text: "The iconic brand launches a groundbreaking streetwear collection that blends urban culture with high fashion. Limited pieces available exclusively at brandG stores.\n\nDemna Gvasalia, Balenciaga's creative force, has once again pushed boundaries with this collection. The line features oversized silhouettes, bold graphics, and unexpected material combinations that challenge traditional notions of luxury.\n\nKey pieces include the Triple S sneaker in new colorways, oversized hoodies with deconstructed details, and statement outerwear that merges technical performance with avant-garde design.\n\nThe collection drops in limited quantities, with exclusive pieces available only through brandG's flagship locations and online platform."
    },
    3: {
        title: "Chanel's Winter 2026 Campaign Features Celebrity Icons",
        date: "November 12, 2026",
        image: "https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?auto=format&q=75&w=800",
        text: "Chanel's latest campaign showcases A-list celebrities wearing the brand's most exclusive pieces. The campaign highlights timeless elegance and modern sophistication.\n\nShot by renowned photographer Karl Lagerfeld's protégé, the campaign features Hollywood's biggest stars in Chanel's iconic tweed suits, little black dresses, and the legendary 2.55 handbag.\n\nThe campaign emphasizes Chanel's commitment to timeless style while embracing contemporary sensibilities. Each celebrity brings their unique interpretation to the brand's classic pieces.\n\nThe winter collection will be available in boutiques worldwide, with select pieces reserved for VIP clients and brand ambassadors."
    },
    4: {
        title: "Louis Vuitton Collaborates with Contemporary Artists",
        date: "November 10, 2026",
        image: "https://images.unsplash.com/photo-1490481651871-ab68de25d43d?auto=format&q=75&w=800",
        text: "Louis Vuitton announces a unique collaboration with three renowned contemporary artists, creating limited edition bags and accessories that merge art with fashion.\n\nThe collaboration features works by Yayoi Kusama, Jeff Koons, and Takashi Murakami, each bringing their distinctive artistic vision to Louis Vuitton's iconic monogram canvas.\n\nKusama's polka dots, Koons' pop art interpretations, and Murakami's colorful characters transform classic LV pieces into wearable art. Each piece is numbered and comes with a certificate of authenticity.\n\nThe collection launches with an exclusive exhibition at Louis Vuitton Foundation in Paris, followed by a global tour to major cities including New York, Tokyo, and London."
    },
    5: {
        title: "Prada Opens Flagship Store in New York",
        date: "November 8, 2026",
        image: "https://images.unsplash.com/photo-1483985988355-763728e1935b?auto=format&q=75&w=800",
        text: "Prada celebrates the opening of its new flagship store on Fifth Avenue, featuring an immersive shopping experience and exclusive collections available only at this location.\n\nThe 15,000 square foot space spans three floors and showcases Prada's complete range from ready-to-wear to leather goods, shoes, and accessories. The store's design blends minimalist architecture with luxurious materials.\n\nExclusive to this location are limited edition pieces created specifically for the New York market, including a capsule collection inspired by the city's energy and diversity.\n\nThe opening event attracted fashion editors, celebrities, and industry insiders, marking a new chapter in Prada's American presence."
    },
    6: {
        title: "Dior's Digital Fashion Show Breaks Records",
        date: "November 5, 2026",
        image: "https://images.unsplash.com/photo-1469334031218-e382a71b716b?auto=format&q=75&w=800",
        text: "Dior's latest virtual fashion show attracted over 10 million viewers worldwide, setting a new standard for digital luxury fashion presentations.\n\nThe show, directed by Maria Grazia Chiuri, featured a stunning collection inspired by feminist literature and empowerment. Models walked through a virtual landscape that blended historical references with futuristic elements.\n\nThe digital format allowed global audiences to experience the show in real-time, with interactive features letting viewers explore looks in 360 degrees and purchase pieces directly.\n\nThis success marks a turning point for luxury fashion, proving that digital innovation can enhance rather than diminish the exclusivity and artistry of haute couture."
    }
};

// Modal functionality
const modal = document.getElementById('newsModal');
const closeBtn = document.querySelector('.close-btn');
const newsCards = document.querySelectorAll('.news-card');

// Open modal when clicking ANYWHERE on the card
newsCards.forEach(card => {
    card.addEventListener('click', (e) => {
        // Don't open if clicking on the Read More button specifically
        // (but we'll handle the button too)
        const newsId = card.getAttribute('data-news');
        const news = newsData[newsId];
        
        if (news) {
            document.getElementById('modalImage').src = news.image;
            document.getElementById('modalDate').textContent = news.date;
            document.getElementById('modalTitle').textContent = news.title;
            document.getElementById('modalText').textContent = news.text;
            
            modal.style.display = 'flex';
            document.body.style.overflow = 'hidden';
        }
    });
});

// Close modal
if (closeBtn) {
    closeBtn.addEventListener('click', () => {
        modal.style.display = 'none';
        document.body.style.overflow = 'auto';
    });
}

// Close modal when clicking outside
if (modal) {
    modal.addEventListener('click', (e) => {
        if (e.target === modal) {
            modal.style.display = 'none';
            document.body.style.overflow = 'auto';
        }
    });
}

// Close modal with Escape key
document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && modal && modal.style.display === 'flex') {
        modal.style.display = 'none';
        document.body.style.overflow = 'auto';
    }
});