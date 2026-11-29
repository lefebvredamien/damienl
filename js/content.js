const siteContent = {
    author: {
        name: "Damien Lefebvre",
        profileImage: "/images/profile_3.JPG",
        cities: [
            {
                name: "France",
                years: "Until 2015",
                blurb: "Born and raised in Aix-les-Bains",
                favorites: {
                    restaurant: "Le Belvédère",
                    run: "la Chapelle de Notre-Dame de l'Unité",
                    museum: "Aqualis"
                },
                image: "/images/city-aix-les-bains.webp"
            },
            {
                name: "Los Angeles",
                years: "2015 — 2019",
                blurb: "Studied Math & CS at UCLA",
                favorites: {
                    restaurant: "The Butcher's Daughter (Abbot Kinney)",
                    run: "Griffith Park",
                    museum: "Academy Museum of Motion Pictures"
                },
                image: "/images/city-los-angeles.webp"
            },
            {
                name: "New York",
                years: "2019 — 2021",
                blurb: "Worked at WorldQuant",
                favorites: {
                    restaurant: "Pastis",
                    run: "Hudson River Park",
                    museum: "The Metropolitan Museum of Art"
                },
                image: "/images/city-new-york.webp"
            },
            {
                name: "Chicago",
                years: "2021 — 2026",
                blurb: "Worked at DRW (HQ)",
                favorites: {
                    restaurant: "Aba",
                    run: "Lincoln Park",
                    museum: "Frederick C. Robie House"
                },
                image: "/images/city-chicago.webp"
            },
            {
                name: "Miami",
                years: "2026 — Present",
                blurb: "Working at DRW (remote)",
                favorites: {
                    restaurant: "Le Bouchon du Grove",
                    run: "Miami Beach Boardwalk",
                    museum: "Vizcaya Museum"
                },
                image: "/images/city-miami.webp"
            }
        ]
    },
    trilogy: {
        description: ["<em>The Road We Pave</em> is a collection of short stories following resourceful characters throughout Europe.",
            "Parts I and II flow chronologically; <em>All that we felt</em> is a prequel spinoff.",
            "<em>Timefall</em> is a standalone short story, and you can find my annual predictions <a href=\"/predictions.html\">here</a>.",
        ]
    },
    coversOnly: true,
    books: [
        {
            id: "illusion",
            title: "Only Its Illusion",
            genre: "Dystopia",
            publication: "Fall 2026",
            pages: 26,
            minutes: 19,
            summary: "Audrey Hayes has much to be thankful for: a supportive husband, two beautiful children, a stable job, and a love for mathematics. Except that she lives in a world where a new drug has revolutionized learning, traditional careers, and the very fabric of society. What are these puzzling dreams she keeps having, that resemble memories from her childhood? And will she be able to contribute novel research in her disrupted field? With help from a student who has a peculiar gift, she’ll find that those who teach are sometimes those who learn the most.",
            coverImage: "/images/illusion.png"
        },
        {
            id: "timefall",
            title: "Timefall",
            genre: "Science fiction",
            publication: "Summer 2026",
            pages: 19,
            minutes: 12,
            summary: "The only thing more iconic than tech firm Koss is the exclusive retreat they host every year, where executives and celebrities alike discover future products before any press does. This year, the founders unveil their greatest innovation to date. But what starts as a celebration quickly turns into a deadly trap. Sergeant Flynn Westlake finds himself an unlikely savior, desperately trying to outwit an invisible enemy. His most dangerous mission will bring him to the brinks of human intelligence, and of time itself.",
            pdfLink: "https://drive.google.com/file/d/1-3jhJ3AreUc80ZZHrwbRFj7jXgrHo75F/view?usp=sharing",
            coverImage: "/images/timefall.png"
        },
        {
            id: "lagrange",
            series: "The Road We Pave",
            title: "Part I: Lagrange",
            genre: "Family saga",
            publication: "Fall 2024",
            pages: 37,
            minutes: 32,
            summary: "Marco grew up an orphan in Monaco, surrounded by wealth and influence, neither of which he possessed. His only hope is his talent for engineering in Formula 1. As the Grand Prix unfolds once again, he uncovers an illegal scheme that could upend the life of those around him and threaten the very sport he depends on.",
            pdfLink: "https://drive.google.com/file/d/13K6ykUXSPs_n85jSraLu6Hg6-zDNs3Gq/view?usp=sharing",
            coverImage: "/images/lagrange.png"
        },
        {
            id: "calantine",
            series: "The Road We Pave",
            title: "Part II: Calantine",
            genre: "Family saga",
            publication: "Fall 2025",
            pages: 60,
            minutes: 53,
            summary: "Get drawn into Courchevel, the luxurious stronghold of the French Alps, where old ties are tested and new ones forged. Follow the tangled paths of power players in a world where loyalty is currency and timing is everything. The game has changed—but the rules remain the same.",
            pdfLink: "https://drive.google.com/file/d/1pvo0TlI1wnr_bNbrMqMKHFC9aezRYjlD/view?usp=sharing",
            coverImage: "/images/calantine.png"
        },
        {
            id: "felt",
            series: "The Road We Pave",
            title: "All that we felt",
            genre: "Romance",
            publication: "Winter 2025",
            pages: 26,
            minutes: 19,
            summary: "The first year at the Conservatoire de Paris can be thrilling and demanding, and Lily already has enough on her plate when she meets the arrogant yet charismatic Paul. He challenges her into an ambitious wager: can either of them win First Prize in their class? The two young prodigies will push each other to the edge of triumph and heartbreak. In the end, winning the wager may mean losing something far more precious.",
            pdfLink: "https://drive.google.com/file/d/1nThwrZa401PYfqRcuhhOGzIQqq6uQF6t/view?usp=sharing",
            coverImage: "/images/felt.png"
        },
        {
            id: "rideau",
            title: "Le Rideau Noir",
            genre: "Thriller",
            publication: "Spring 2019",
            pages: 23,
            minutes: 30,
            language: "France",
            summary: "Retrouvez les œuvres iconiques d’Alain Lefebvre dans cette incursion fracassante. Auguste et Solène (<a href=\"https://www.amazon.fr/Lempereur-Alain-Lefebvre/dp/1521704635\" target=\"_blank\" rel=\"noopener\">l’Empereur</a>) s’improvisent en co-équipier avec Albert Lordon (<a href=\"https://www.amazon.fr/gp/product/B0768ZZ8HW?tag=blodalalef-21&amp;linkId=c88419a0c337e782ea70562694b6ad33\" target=\"_blank\" rel=\"noopener\">Affaire classée</a>) pour combattre les spéciaux (<a href=\"https://www.amazon.fr/Perdu-dans-Temps-Rechercher-TransContinum-ebook/dp/B00375LYFU#averageCustomerReviewsAnchor\" target=\"_blank\" rel=\"noopener\">Perdu dans le Temps</a>). Après une évasion de prison et l’arrivée d’un héros mythique à l’EPFL, ils auront une seule chance pour réussir leur plus dangereuse mission : empêcher un virus mortel, le Rideau Noir, de s’abattre sur Londres.",
            pdfLink: "https://drive.google.com/file/d/1ejxW32RkFpGdZXAQVHqKGdO6I2p7Jmhh/view?usp=sharing",
            coverImage: "/images/rideau.png"
        },
    ],
    predictions: {
        description: [
            "Every December, I make predictions in 10 categories for the upcoming year."
        ],
        list: [
            {
                id: "prediction1",
                title: "2025",
                link: "/pages/Australia_2025.html",
                coverImage: "/images/2025.jpeg",
            },
            {
                id: "prediction2",
                title: "2026",
                link: "/pages/Odyssey_2026.html",
                coverImage: "/images/2026.jpeg",
            }
        ]
    },
    social: [
        {
            type: "email",
            url: "damien4680@gmail.com",
            title: "Email"
        },
        {
            type: "linkedin",
            url: "https://www.linkedin.com/in/lefebvredamien/",
            title: "LinkedIn"
        },
        {
            type: "instagram",
            url: "https://www.instagram.com/damienlcom/",
            title: "Instagram"
        }
    ]
};
