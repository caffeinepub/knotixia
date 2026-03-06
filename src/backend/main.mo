import Text "mo:core/Text";
import Array "mo:core/Array";
import Order "mo:core/Order";
import Map "mo:core/Map";
import Iter "mo:core/Iter";
import Runtime "mo:core/Runtime";

actor {
  // Types
  type Article = {
    id : Nat;
    title : Text;
    slug : Text;
    summary : Text;
    body : Text;
    categories : [Text];
    tags : [Text];
    coverImageUrl : Text;
    author : Text;
    isPublished : Bool;
    createdAt : Int;
    updatedAt : Int;
  };

  type Category = {
    id : Nat;
    name : Text;
    slug : Text;
  };

  module Category {
    public func compare(cat1 : Category, cat2 : Category) : Order.Order {
      Text.compare(cat1.name, cat2.name);
    };
  };

  module Article {
    public func compare(article1 : Article, article2 : Article) : Order.Order {
      Text.compare(article1.title, article2.title);
    };
  };

  // Persistent data structures
  let articles = Map.empty<Nat, Article>();
  let categories = Map.empty<Nat, Category>();

  var nextArticleId = 6;
  var nextCategoryId = 6;

  // Add sample categories if empty
  public shared ({ caller }) func initializeSampleData() : async () {
    if (categories.isEmpty()) {
      let sampleCategories = [
        {
          id = 1;
          name = "Science";
          slug = "science";
        },
        {
          id = 2;
          name = "History";
          slug = "history";
        },
        {
          id = 3;
          name = "Technology";
          slug = "technology";
        },
        {
          id = 4;
          name = "Arts";
          slug = "arts";
        },
        {
          id = 5;
          name = "Nature";
          slug = "nature";
        },
      ];

      for (category in sampleCategories.values()) {
        categories.add(category.id, category);
      };
    };

    // Add sample articles if empty
    if (articles.isEmpty()) {
      let sampleArticles = [
        {
          id = 1;
          title = "The Theory of Relativity";
          slug = "the-theory-of-relativity";
          summary = "An introduction to Einstein's groundbreaking theory.";
          body = "<h1>The Theory of Relativity</h1><p>Albert Einstein's theory transformed our understanding of space, time, and gravity.</p>";
          categories = ["Science"];
          tags = ["physics", "Einstein"];
          coverImageUrl = "#";
          author = "Admin";
          isPublished = true;
          createdAt = 1685173567;
          updatedAt = 1685173567;
        },
        {
          id = 2;
          title = "The Renaissance Period";
          slug = "the-renaissance-period";
          summary = "A look at the cultural rebirth in Europe from the 14th to 17th century.";
          body = "<h1>The Renaissance Period</h1><p>This era marked a profound transformation in art, literature, and science.</p>";
          categories = ["Arts", "History"];
          tags = ["art", "culture", "science"];
          coverImageUrl = "#";
          author = "Admin";
          isPublished = true;
          createdAt = 1685173570;
          updatedAt = 1685173570;
        },
        {
          id = 3;
          title = "Quantum Computing Explained";
          slug = "quantum-computing-explained";
          summary = "A beginner's guide to the world of quantum mechanics and computing.";
          body = "<h1>Quantum Computing</h1><p>Learn how quantum computers use qubits and superposition to solve complex problems.</p>";
          categories = ["Technology", "Science"];
          tags = ["computing", "quantum", "physics"];
          coverImageUrl = "#";
          author = "Admin";
          isPublished = true;
          createdAt = 1685173572;
          updatedAt = 1685173572;
        },
        {
          id = 4;
          title = "Climate Change Impact on Biodiversity";
          slug = "climate-change-biodiversity";
          summary = "Exploring the effects of climate change on global ecosystems.";
          body = "<h1>Climate Change & Biodiversity</h1><p>Discover how rising temperatures affect plant and animal life worldwide.</p>";
          categories = ["Nature", "Science"];
          tags = ["climate", "environment", "biodiversity"];
          coverImageUrl = "#";
          author = "Admin";
          isPublished = true;
          createdAt = 1685173574;
          updatedAt = 1685173574;
        },
        {
          id = 5;
          title = "World War II Timeline";
          slug = "world-war-ii-timeline";
          summary = "A chronological overview of significant events during World War II.";
          body = "<h1>World War II Timeline</h1><p>Explore the major battles, turning points, and consequences of this global conflict.</p>";
          categories = ["History"];
          tags = ["war", "timeline", "conflict"];
          coverImageUrl = "#";
          author = "Admin";
          isPublished = true;
          createdAt = 1685173576;
          updatedAt = 1685173576;
        },
      ];

      for (article in sampleArticles.values()) {
        articles.add(article.id, article);
      };
    };
  };

  // Category management
  public shared ({ caller }) func createCategory(name : Text, slug : Text) : async Category {
    let category : Category = {
      id = nextCategoryId;
      name;
      slug;
    };
    categories.add(nextCategoryId, category);
    nextCategoryId += 1;
    category;
  };

  public shared ({ caller }) func updateCategory(id : Nat, name : Text, slug : Text) : async Category {
    switch (categories.get(id)) {
      case (null) { Runtime.trap("Category not found") };
      case (?_) {
        let updatedCategory : Category = {
          id;
          name;
          slug;
        };
        categories.add(id, updatedCategory);
        updatedCategory;
      };
    };
  };

  public shared ({ caller }) func deleteCategory(id : Nat) : async () {
    categories.remove(id);
  };

  public query ({ caller }) func getAllCategories() : async [Category] {
    categories.values().toArray();
  };

  public query ({ caller }) func getCategoryById(id : Nat) : async ?Category {
    categories.get(id);
  };

  // Article management
  public shared ({ caller }) func createArticle(
    title : Text,
    slug : Text,
    summary : Text,
    body : Text,
    categories : [Text],
    tags : [Text],
    coverImageUrl : Text,
    author : Text,
    isPublished : Bool,
    createdAt : Int,
  ) : async Article {
    let article : Article = {
      id = nextArticleId;
      title;
      slug;
      summary;
      body;
      categories;
      tags;
      coverImageUrl;
      author;
      isPublished;
      createdAt;
      updatedAt = createdAt;
    };

    articles.add(nextArticleId, article);
    nextArticleId += 1;
    article;
  };

  public shared ({ caller }) func updateArticle(
    id : Nat,
    title : Text,
    slug : Text,
    summary : Text,
    body : Text,
    categories : [Text],
    tags : [Text],
    coverImageUrl : Text,
    author : Text,
    isPublished : Bool,
    updatedAt : Int,
  ) : async Article {
    switch (articles.get(id)) {
      case (null) { Runtime.trap("Article not found") };
      case (?existing) {
        let updatedArticle : Article = {
          id;
          title;
          slug;
          summary;
          body;
          categories;
          tags;
          coverImageUrl;
          author;
          isPublished;
          createdAt = existing.createdAt;
          updatedAt;
        };
        articles.add(id, updatedArticle);
        updatedArticle;
      };
    };
  };

  public shared ({ caller }) func deleteArticle(id : Nat) : async () {
    articles.remove(id);
  };

  public query ({ caller }) func getAllArticles() : async [Article] {
    articles.values().toArray().sort();
  };

  public query ({ caller }) func getPublishedArticles() : async [Article] {
    articles.values().toArray().sort().filter(func(a) { a.isPublished });
  };

  public query ({ caller }) func getArticleById(id : Nat) : async ?Article {
    articles.get(id);
  };

  public query ({ caller }) func getArticleBySlug(slug : Text) : async ?Article {
    articles.values().find(func(article) { Text.equal(article.slug, slug) });
  };

  public query ({ caller }) func searchArticles(searchTerm : Text) : async [Article] {
    let termLower = searchTerm.toLower();
    let filtered = articles.values().filter(
      func(article) {
        article.title.toLower().contains(#text termLower) or
        article.body.toLower().contains(#text termLower)
      }
    );
    filtered.toArray();
  };

  public query ({ caller }) func getArticlesByCategory(category : Text) : async [Article] {
    articles.values().toArray().sort().filter(func(article) { article.categories.find(func(cat) { Text.equal(cat, category) }) != null });
  };

  public query ({ caller }) func getArticlesByTag(tag : Text) : async [Article] {
    articles.values().toArray().sort().filter(func(article) { article.tags.find(func(t) { Text.equal(t, tag) }) != null });
  };

  public shared ({ caller }) func togglePublishArticle(id : Nat) : async Article {
    switch (articles.get(id)) {
      case (null) { Runtime.trap("Article not found") };
      case (?article) {
        let updated : Article = {
          id = article.id;
          title = article.title;
          slug = article.slug;
          summary = article.summary;
          body = article.body;
          categories = article.categories;
          tags = article.tags;
          coverImageUrl = article.coverImageUrl;
          author = article.author;
          isPublished = not article.isPublished;
          createdAt = article.createdAt;
          updatedAt = article.updatedAt;
        };
        articles.add(id, updated);
        updated;
      };
    };
  };
};
