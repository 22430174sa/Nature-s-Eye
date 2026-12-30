import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import multer from "multer";
import path from "path";
import fs from "fs";
import { fileURLToPath } from "url";
import db from "./config.js";

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = process.env.PORT || 5000;
const JWT_SECRET = process.env.JWT_SECRET || "natures_eye_secret_key_2026";

app.set("trust proxy", 1);
app.use(cors());
app.use(express.json());

// Serve uploaded images statically from /uploads
const uploadDir = process.env.UPLOAD_DIR || "/app/uploads";
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}
app.use("/uploads", express.static(uploadDir));

// Configure Multer for saving uploaded photos & avatars
const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, uploadDir),
  filename: (req, file, cb) => {
    const uniqueName = `${Date.now()}_${file.originalname.replace(/\s+/g, "_")}`;
    cb(null, uniqueName);
  }
});
const upload = multer({ storage });

// Helper functions
const getBaseUrl = (req) => `${req.protocol}://${req.get("host")}`;

const countryToFlag = (country) => {
  const map = {
    lebanon: "LB", lb: "LB",
    egypt: "EG", eg: "EG",
    jordan: "JO", jo: "JO",
    france: "FR", fr: "FR",
    italy: "IT", it: "IT",
    japan: "JP", jp: "JP",
    usa: "US", us: "US", "united states": "US",
    uk: "GB", gb: "GB", "united kingdom": "GB"
  };
  return map[country?.toLowerCase()] || "UN";
};

// ==========================================
// RBAC & JWT AUTHENTICATION MIDDLEWARE
// ==========================================
const verifyToken = (req, res, next) => {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return res.status(401).json({ error: "Access denied. Please log in." });
  }
  const token = authHeader.split(" ")[1];
  try {
    req.user = jwt.verify(token, JWT_SECRET);
    next();
  } catch (err) {
    return res.status(401).json({ error: "Invalid or expired token." });
  }
};

const authorizeRoles = (...allowedRoles) => {
  return (req, res, next) => {
    if (!req.user || !allowedRoles.includes(req.user.role)) {
      return res.status(403).json({ error: "Forbidden: Insufficient permissions." });
    }
    next();
  };
};

// ==========================================
// 1. AUTHENTICATION (SIGNUP & LOGIN)
// ==========================================
app.post("/api/auth", (req, res) => {
  const action = req.query.action;

  if (action === "signup") {
    const { firstName, lastName, email, password, country, role = "photographer", clubName, registrationNo } = req.body;
    if (!firstName || !lastName || !email || !password || !country) {
      return res.status(400).json({ error: "All required fields must be filled." });
    }

    const allowedRoles = ["photographer", "organizer"];
    const safeRole = allowedRoles.includes(role) ? role : "photographer";

    db.query("SELECT id FROM users WHERE email = ?", [email.trim()], async (err, existing) => {
      if (err) return res.status(500).json({ error: err.message });
      if (existing.length > 0) {
        return res.status(409).json({ error: "Email is already registered." });
      }

      const hashedPassword = await bcrypt.hash(password, 10);
      const joinedDate = new Date().toLocaleString("en-US", { month: "long", year: "numeric" });

      const qInsertUser = "INSERT INTO users (`first_name`, `last_name`, `email`, `password`, `country`, `role`, `joined_date`) VALUES (?,?,?,?,?,?,?)";
      db.query(qInsertUser, [firstName.trim(), lastName.trim(), email.trim(), hashedPassword, country.trim(), safeRole, joinedDate], (err2, userResult) => {
        if (err2) return res.status(500).json({ error: err2.message });

        const userId = userResult.insertId;
        let slug = null;

        const finishSignup = () => {
          const token = jwt.sign({ id: userId, role: safeRole }, JWT_SECRET, { expiresIn: "24h" });
          return res.json({
            message: "Account created successfully!",
            token,
            user: {
              id: userId,
              first_name: firstName.trim(),
              last_name: lastName.trim(),
              email: email.trim(),
              country: country.trim(),
              role: safeRole,
              slug,
              clubName: clubName || null,
              registrationNo: registrationNo || null
            }
          });
        };

        if (safeRole === "photographer") {
          slug = `${firstName}-${lastName}`.toLowerCase().replace(/[^a-z0-9]+/g, "-") + `-${userId}`;
          const qProfile = "INSERT INTO photographer_profiles (`user_id`, `slug`, `tagline`, `statement`) VALUES (?,?,?,?)";
          db.query(qProfile, [userId, slug, "Nature photographer exploring hidden wonders.", "Passionate about capturing and preserving Earth's natural landscapes."], (err3) => {
            if (err3) return res.status(500).json({ error: err3.message });
            finishSignup();
          });
        } else {
          finishSignup();
        }
      });
    });
    return;
  }

  if (action === "login") {
    const { email, password, country } = req.body;
    db.query("SELECT * FROM users WHERE email = ?", [email?.trim()], async (err, rows) => {
      if (err) return res.status(500).json({ error: err.message });
      const user = rows[0];

      if (!user) {
        return res.status(401).json({ error: "Invalid email or password." });
      }

      const isMatch = await bcrypt.compare(password, user.password);
      if (!isMatch) {
        return res.status(401).json({ error: "Invalid email or password." });
      }

      if (country && user.country.toLowerCase() !== country.trim().toLowerCase()) {
        return res.status(401).json({ error: "Selected country does not match your account." });
      }

      const sendLoginResponse = () => {
        const token = jwt.sign({ id: user.id, role: user.role }, JWT_SECRET, { expiresIn: "24h" });
        delete user.password;
        return res.json({ message: "Login successful", token, user });
      };

      if (user.role === "photographer") {
        db.query("SELECT slug FROM photographer_profiles WHERE user_id = ?", [user.id], (err2, pRows) => {
          if (err2) return res.status(500).json({ error: err2.message });
          user.slug = pRows[0]?.slug || null;
          sendLoginResponse();
        });
      } else {
        sendLoginResponse();
      }
    });
    return;
  }

  return res.status(400).json({ error: "Invalid action" });
});

// ==========================================
// 2. PHOTOGRAPHERS (GET LIST & SINGLE PROFILE)
// ==========================================
app.get("/api/photographers", (req, res) => {
  const baseUrl = getBaseUrl(req);
  const { slug } = req.query;

  if (slug) {
    const q = `SELECT p.*, u.first_name, u.last_name, u.country, u.joined_date 
               FROM photographer_profiles p 
               JOIN users u ON p.user_id = u.id 
               WHERE p.slug = ?`;

    db.query(q, [slug], (err, rows) => {
      if (err) return res.status(500).json({ error: err.message });
      if (rows.length === 0) return res.status(404).json({ error: "Photographer not found" });

      const prof = rows[0];
      const qPhotos = `SELECT id, photographer_id, photographer_name AS photographer, title, category, 
                              CONCAT(?, image_url) AS image, location, description 
                       FROM photos WHERE photographer_id = ? ORDER BY id DESC`;

      db.query(qPhotos, [baseUrl, prof.user_id], (err2, photos) => {
        if (err2) return res.status(500).json({ error: err2.message });

        const achievements = [prof.achievement_1, prof.achievement_2, prof.achievement_3].filter(Boolean);

        return res.json({
          user_id: prof.user_id,
          id: prof.slug,
          name: `${prof.first_name} ${prof.last_name}`,
          country: prof.country,
          flag: countryToFlag(prof.country),
          avatar: prof.avatar ? `${baseUrl}${prof.avatar}` : `${baseUrl}/uploads/amjad.jpg`,
          tagline: prof.tagline,
          instagramUrl: prof.instagram_url,
          joinedDate: prof.joined_date,
          achievements: achievements.length > 0 ? achievements : ["Nature's Eye Featured Contributor"],
          statement: prof.statement,
          photos
        });
      });
    });
    return;
  }

  const qList = `SELECT p.slug AS id, CONCAT(u.first_name, ' ', u.last_name) AS name 
                 FROM photographer_profiles p 
                 JOIN users u ON p.user_id = u.id 
                 ORDER BY u.id ASC`;

  db.query(qList, (err, list) => {
    if (err) return res.status(500).json({ error: err.message });
    return res.json(list);
  });
});

// ==========================================
// 3. UPDATE PHOTOGRAPHER PROFILE (PUT - UNI STYLE)
// ==========================================
app.put("/api/photographers/:id", verifyToken, authorizeRoles("photographer", "admin"), upload.single("avatar"), (req, res) => {
  const { id } = req.params;
  const { tagline, instagram_url, achievement_1, achievement_2, achievement_3, statement } = req.body;

  if (!id) {
    return res.status(400).json({ error: "User ID is required." });
  }

  if (req.user.role !== "admin" && Number(req.user.id) !== Number(id)) {
    return res.status(403).json({ error: "Unauthorized to edit this profile." });
  }

  const params = [
    tagline?.trim() || "",
    instagram_url?.trim() || null,
    achievement_1?.trim() || null,
    achievement_2?.trim() || null,
    achievement_3?.trim() || null,
    statement?.trim() || ""
  ];

  let avatarSql = "";
  if (req.file) {
    avatarSql = ", `avatar` = ?";
    params.push(`/uploads/${req.file.filename}`);
  }
  params.push(id);

  const q = `UPDATE photographer_profiles 
             SET \`tagline\` = ?, \`instagram_url\` = ?, \`achievement_1\` = ?, \`achievement_2\` = ?, \`achievement_3\` = ?, \`statement\` = ? ${avatarSql} 
             WHERE user_id = ?`;

  db.query(q, params, (err, data) => {
    if (err) return res.status(500).json({ error: err.message });
    if (data.affectedRows === 0) {
      return res.status(404).json({ error: "Photographer profile not found" });
    }
    return res.json({ message: "Photographer profile updated" });
  });
});

// ==========================================
// 4. PHOTOS (GET ALL/FILTER/SEARCH, UPLOAD, DELETE)
// ==========================================
app.get("/api/photos", (req, res) => {
  const baseUrl = getBaseUrl(req);
  const { category, search } = req.query;

  let q = `SELECT id, photographer_id, photographer_name AS photographer, title, category, 
                  CONCAT(?, image_url) AS image, location, description 
           FROM photos WHERE 1=1`;
  const params = [baseUrl];

  if (category) {
    q += " AND category = ?";
    params.push(category);
  }
  if (search) {
    q += " AND (title LIKE ? OR location LIKE ? OR description LIKE ? OR photographer_name LIKE ?)";
    const like = `%${search}%`;
    params.push(like, like, like, like);
  }
  q += " ORDER BY id DESC";

  db.query(q, params, (err, rows) => {
    if (err) return res.status(500).json({ error: err.message });
    return res.json(rows);
  });
});

app.post("/api/photos", verifyToken, authorizeRoles("photographer", "admin"), upload.single("image"), (req, res) => {
  const { photographer_id, photographer_name, title, category, location, description } = req.body;
  if (!req.file) return res.status(400).json({ error: "Image file is required." });
  if (!title || !category || !location || !description) {
    return res.status(400).json({ error: "All photo fields are required." });
  }

  const imageUrl = `/uploads/${req.file.filename}`;
  const q = "INSERT INTO photos (`photographer_id`, `photographer_name`, `title`, `category`, `image_url`, `location`, `description`) VALUES (?,?,?,?,?,?,?)";

  db.query(q, [photographer_id || req.user.id, photographer_name, title.trim(), category.trim(), imageUrl, location.trim(), description.trim()], (err, data) => {
    if (err) return res.status(500).json({ error: err.message });
    return res.json({ message: "Photo uploaded successfully!", id: data.insertId });
  });
});

app.delete("/api/photos/:id", verifyToken, authorizeRoles("photographer", "admin"), (req, res) => {
  const photoId = req.params.id;
  db.query("SELECT photographer_id, image_url FROM photos WHERE id = ?", [photoId], (err, rows) => {
    if (err) return res.status(500).json({ error: err.message });
    if (rows.length === 0) return res.status(404).json({ error: "Photo not found." });

    if (req.user.role !== "admin" && Number(rows[0].photographer_id) !== Number(req.user.id)) {
      return res.status(403).json({ error: "Unauthorized to delete this photo." });
    }

    const filePath = path.join(__dirname, rows[0].image_url);
    if (fs.existsSync(filePath)) fs.unlinkSync(filePath);

    db.query("DELETE FROM photos WHERE id = ?", [photoId], (err2) => {
      if (err2) return res.status(500).json({ error: err2.message });
      return res.json({ message: "Photo deleted" });
    });
  });
});

// ==========================================
// 5. CLUB EXPEDITIONS (GET & CREATE)
// ==========================================
app.get("/api/trips", (req, res) => {
  const q = `SELECT id, club_name AS clubName, country, trip_title AS tripTitle, duration, 
                    group_size AS groupSize, landscape, description, contact_email AS contactEmail 
             FROM club_expeditions WHERE is_verified = 1 ORDER BY id DESC`;

  db.query(q, (err, rows) => {
    if (err) return res.status(500).json({ error: err.message });
    return res.json(rows);
  });
});

app.post("/api/trips", verifyToken, authorizeRoles("organizer", "admin"), (req, res) => {
  const { organizer_id, clubName, registrationNo, country, tripTitle, duration, groupSize, landscape, description, contactEmail } = req.body;
  if (!clubName || !country || !tripTitle || !duration || !groupSize || !landscape || !description) {
    return res.status(400).json({ error: "All expedition fields are required." });
  }

  const q = `INSERT INTO club_expeditions (\`organizer_id\`, \`club_name\`, \`registration_no\`, \`country\`, \`trip_title\`, \`duration\`, \`group_size\`, \`landscape\`, \`description\`, \`contact_email\`, \`is_verified\`) 
             VALUES (?,?,?,?,?,?,?,?,?,?,1)`;

  db.query(q, [organizer_id || req.user.id, clubName.trim(), registrationNo || null, country.trim(), tripTitle.trim(), duration.trim(), groupSize.trim(), landscape.trim(), description.trim(), contactEmail], (err, data) => {
    if (err) return res.status(500).json({ error: err.message });
    return res.json(data);
  });
});

// ==========================================
// 6. DELETE USER ACCOUNT (DELETE - UNI STYLE)
// ==========================================
app.delete("/api/users/:id", verifyToken, (req, res) => {
  const { id } = req.params;
  if (!id) return res.status(400).json({ error: "User ID is required." });

  if (req.user.role !== "admin" && Number(req.user.id) !== Number(id)) {
    return res.status(403).json({ error: "Unauthorized to delete this account." });
  }

  db.query("SELECT image_url FROM photos WHERE photographer_id = ?", [id], (err, photos) => {
    if (err) return res.status(500).json({ error: err.message });

    for (const p of photos) {
      const filePath = path.join(__dirname, p.image_url);
      if (fs.existsSync(filePath)) fs.unlinkSync(filePath);
    }

    db.query("DELETE FROM photos WHERE photographer_id = ?", [id], (err1) => {
      if (err1) return res.status(500).json({ error: err1.message });

      db.query("DELETE FROM photographer_profiles WHERE user_id = ?", [id], (err2) => {
        if (err2) return res.status(500).json({ error: err2.message });

        db.query("DELETE FROM club_expeditions WHERE organizer_id = ?", [id], (err3) => {
          if (err3) return res.status(500).json({ error: err3.message });

          db.query("DELETE FROM users WHERE id = ?", [id], (err4, data) => {
            if (err4) return res.status(500).json({ error: err4.message });
            if (data.affectedRows === 0) {
              return res.status(404).json({ error: "User not found" });
            }
            return res.json({ message: "User deleted" });
          });
        });
      });
    });
  });
});

// ==========================================
// 7. ADMIN DASHBOARD (GET DATA & PUT UPDATES FOR HOME, ABOUT US & CONTENT)
// ==========================================
app.get("/api/admin", (req, res) => {
  const qPhotographers = `SELECT u.id, u.first_name, u.last_name, u.email, u.country, u.joined_date, p.slug 
                          FROM users u LEFT JOIN photographer_profiles p ON u.id = p.user_id 
                          WHERE u.role = 'photographer' ORDER BY u.id DESC`;

  db.query(qPhotographers, (err, photographers) => {
    if (err) return res.status(500).json({ error: err.message });

    const qClubs = "SELECT id, club_name, country, trip_title, duration, contact_email FROM club_expeditions ORDER BY id DESC";
    db.query(qClubs, (err2, clubs) => {
      if (err2) return res.status(500).json({ error: err2.message });

      db.query("SELECT * FROM site_content", (err3, contentRows) => {
        if (err3) return res.status(500).json({ error: err3.message });

        const content = {};
        for (const row of contentRows) {
          content[row.section_key] = row;
        }

        return res.json({ photographers, clubs, content });
      });
    });
  });
});

app.post("/api/admin/upload-image", verifyToken, authorizeRoles("admin"), upload.single("image"), (req, res) => {
  if (!req.file) {
    return res.status(400).json({ error: "No image file uploaded." });
  }
  return res.json({ image_url: `/uploads/${req.file.filename}` });
});

// PUT: Update multiple sections at once (Home page, About Us page, Content page)
app.put("/api/admin/content", verifyToken, authorizeRoles("admin"), (req, res) => {
  const { sections } = req.body;

  if (!Array.isArray(sections) || sections.length === 0) {
    return res.status(400).json({ error: "Sections array is required" });
  }

  let completed = 0;
  let hasError = false;

  const q = "UPDATE site_content SET `title` = ?, `subtitle` = ?, `body_text` = ?, `image_url` = ? WHERE section_key = ?";

  sections.forEach((sec) => {
    db.query(
      q,
      [
        sec.title?.trim() || "",
        sec.subtitle?.trim() || "",
        sec.body_text?.trim() || "",
        sec.image_url?.trim() || null,
        sec.section_key
      ],
      (err) => {
        if (hasError) return;
        if (err) {
          hasError = true;
          return res.status(500).json({ error: err.message });
        }
        completed++;
        if (completed === sections.length) {
          return res.json({ message: "Page content updated" });
        }
      }
    );
  });
});

// PUT: Update one specific section (e.g., /api/admin/content/home_hero or /api/admin/content/about_us)
app.put("/api/admin/content/:section_key", verifyToken, authorizeRoles("admin"), (req, res) => {
  const { section_key } = req.params;
  const { title, subtitle, body_text, image_url } = req.body;

  if (!section_key) {
    return res.status(400).json({ error: "Section key is required" });
  }

  const q = "UPDATE site_content SET `title` = ?, `subtitle` = ?, `body_text` = ?, `image_url` = ? WHERE section_key = ?";

  db.query(
    q,
    [
      title?.trim() || "",
      subtitle?.trim() || "",
      body_text?.trim() || "",
      image_url?.trim() || null,
      section_key
    ],
    (err, data) => {
      if (err) return res.status(500).json({ error: err.message });
      if (data.affectedRows === 0) {
        return res.status(404).json({ error: "Section not found" });
      }
      return res.json({ message: "Section updated" });
    }
  );
});

app.delete("/api/admin/clubs/:id", verifyToken, authorizeRoles("admin"), (req, res) => {
  const { id } = req.params;
  db.query("DELETE FROM club_expeditions WHERE id = ?", [id], (err, data) => {
    if (err) return res.status(500).json({ error: err.message });
    if (data.affectedRows === 0) {
      return res.status(404).json({ error: "Club expedition not found" });
    }
    return res.json({ message: "Club expedition deleted" });
  });
});

app.listen(PORT, () => {
  console.log(`Connected to the backend on port ${PORT}.`);
});
