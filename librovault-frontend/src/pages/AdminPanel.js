import React, { useState, useRef } from "react";
import axios from "axios";
import "bootstrap-icons/font/bootstrap-icons.css";

const AdminPanel = () => {
  const [books, setBooks] = useState([]);
  const [bookForm, setBookForm] = useState({
    id: null,
    title: "",
    author: "",
    categoryId: 0,
    language: "English",
    isbn: "",
    numberOfPages: "",
    publisher: "",
    publicationDate: "",
    edition: "",
    description: "",
    cost: "",
    imageUrl: "",
  });
  const [isEditing, setIsEditing] = useState(false);

  const [categories, setCategories] = useState([
    { id: 1, name: "Fiction" },
    { id: 2, name: "Non-Fiction" },
    { id: 3, name: "Science" },
    { id: 4, name: "Biography" },
  ]);
  const [newCategory, setNewCategory] = useState("");
  const [activeTab, setActiveTab] = useState("books");
  const [history] = useState([]);

  const fileInputRef = useRef(null);
  const token = localStorage.getItem("userToken");

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      // In real project, upload the file to a storage service and get URL
      const reader = new FileReader();
      reader.onloadend = () => {
        setBookForm({
          ...bookForm,
          imageUrl: reader.result, // Using base64 for now
        });
      };
      reader.readAsDataURL(file);
    }
  };

  const handleBookSubmit = async (e) => {
    e.preventDefault();

    try {
      const payload = {
        title: bookForm.title,
        author: bookForm.author,
        isbn: bookForm.isbn,
        publisher: bookForm.publisher,
        publicationDate: bookForm.publicationDate || new Date().toISOString(),
        edition: bookForm.edition,
        language: bookForm.language,
        numberOfPages: Number(bookForm.numberOfPages),
        description: bookForm.description,
        cost: Number(bookForm.cost),
        imageUrl: bookForm.imageUrl || "https://via.placeholder.com/150x200?text=No+Cover",
        categoryId: Number(bookForm.categoryId),
      };

      await axios.post("https://localhost:7093/api/Book/add", payload, {
        headers: {
          Authorization: `Bearer ${localStorage.getItem("userToken")}`,
        },
      });

      alert("Book added successfully!");
      setBooks([...books, { ...payload, id: Date.now() }]);
      resetBookForm();
    } catch (error) {
      console.error("Error adding book:", error);
      alert(error.response?.data || "Failed to add book.");
    }
  };

  const editBook = (book) => {
    setBookForm({
      ...book,
      categoryId: book.categoryId || 0,
    });
    setIsEditing(true);
  };

  const deleteBook = (id) => {
    setBooks(books.filter((book) => book.id !== id));
  };

  const resetBookForm = () => {
    setBookForm({
      id: null,
      title: "",
      author: "",
      categoryId: 0,
      language: "English",
      isbn: "",
      numberOfPages: "",
      publisher: "",
      publicationDate: "",
      edition: "",
      description: "",
      cost: "",
      imageUrl: "",
    });
    setIsEditing(false);
  };

  const addCategory = () => {
    if (newCategory && !categories.find((c) => c.name === newCategory)) {
      setCategories([...categories, { id: Date.now(), name: newCategory }]);
      setNewCategory("");
    }
  };

  const removeCategory = (id) => {
    setCategories(categories.filter((c) => c.id !== id));
  };

  return (
    <div className="container-fluid py-3">
      <div className="row">
        {/* Sidebar */}
        <div className="col-md-3 col-lg-2 d-md-block bg-light sidebar">
          <div className="position-sticky pt-3">
            <ul className="nav flex-column">
              <li className="nav-item">
                <button
                  className={`nav-link ${activeTab === "books" ? "active" : ""}`}
                  onClick={() => setActiveTab("books")}
                >
                  <i className="bi bi-book me-2"></i>
                  Books Management
                </button>
              </li>
              <li className="nav-item">
                <button
                  className={`nav-link ${activeTab === "categories" ? "active" : ""}`}
                  onClick={() => setActiveTab("categories")}
                >
                  <i className="bi bi-tags me-2"></i>
                  Categories
                </button>
              </li>
              <li className="nav-item">
                <button
                  className={`nav-link ${activeTab === "history" ? "active" : ""}`}
                  onClick={() => setActiveTab("history")}
                >
                  <i className="bi bi-clock-history me-2"></i>
                  Borrow History
                </button>
              </li>
            </ul>
          </div>
        </div>

        {/* Main Content */}
        <div className="col-md-9 col-lg-10 ms-sm-auto px-md-4">
          {/* Books Management */}
          {activeTab === "books" && (
            <div className="row">
              <div className="col-12">
                <h2 className="mb-4 text-primary">
                  <i className="bi bi-book me-2"></i>
                  {isEditing ? "Edit Book" : "Add New Book"}
                </h2>

                <div className="card shadow-sm mb-4">
                  <div className="card-body">
                    <form onSubmit={handleBookSubmit}>
                      <div className="row g-3">
                        {/* Image Upload */}
                        <div className="col-md-3">
                          <div
                            className="border rounded bg-light d-flex align-items-center justify-content-center"
                            style={{
                              width: "150px",
                              height: "200px",
                              overflow: "hidden",
                              cursor: "pointer",
                            }}
                            onClick={() => fileInputRef.current.click()}
                          >
                            {bookForm.imageUrl ? (
                              <img
                                src={bookForm.imageUrl}
                                alt="Preview"
                                className="img-fluid h-100"
                                style={{ objectFit: "cover" }}
                              />
                            ) : (
                              <div className="text-center text-muted">
                                <i className="bi bi-image" style={{ fontSize: "2rem" }}></i>
                                <div className="small">Click to upload cover</div>
                              </div>
                            )}
                          </div>
                          <input
                            type="file"
                            ref={fileInputRef}
                            onChange={handleImageChange}
                            accept="image/*"
                            className="d-none"
                          />
                        </div>

                        {/* Form Fields */}
                        <div className="col-md-9">
                          <div className="row g-3">
                            <div className="col-md-6">
                              <label className="form-label">Title*</label>
                              <input
                                type="text"
                                className="form-control"
                                value={bookForm.title}
                                onChange={(e) => setBookForm({ ...bookForm, title: e.target.value })}
                                required
                              />
                            </div>
                            <div className="col-md-6">
                              <label className="form-label">Author*</label>
                              <input
                                type="text"
                                className="form-control"
                                value={bookForm.author}
                                onChange={(e) => setBookForm({ ...bookForm, author: e.target.value })}
                                required
                              />
                            </div>
                            <div className="col-md-4">
                              <label className="form-label">Category</label>
                              <select
                                className="form-select"
                                value={bookForm.categoryId}
                                onChange={(e) => setBookForm({ ...bookForm, categoryId: e.target.value })}
                              >
                                <option value="0">Select Category</option>
                                {categories.map((cat) => (
                                  <option key={cat.id} value={cat.id}>
                                    {cat.name}
                                  </option>
                                ))}
                              </select>
                            </div>
                            <div className="col-md-4">
                              <label className="form-label">Language</label>
                              <input
                                type="text"
                                className="form-control"
                                value={bookForm.language}
                                onChange={(e) => setBookForm({ ...bookForm, language: e.target.value })}
                              />
                            </div>
                            <div className="col-md-4">
                              <label className="form-label">ISBN</label>
                              <input
                                type="text"
                                className="form-control"
                                value={bookForm.isbn}
                                onChange={(e) => setBookForm({ ...bookForm, isbn: e.target.value })}
                              />
                            </div>
                            <div className="col-md-6">
                              <label className="form-label">Publisher</label>
                              <input
                                type="text"
                                className="form-control"
                                value={bookForm.publisher}
                                onChange={(e) => setBookForm({ ...bookForm, publisher: e.target.value })}
                              />
                            </div>
                            <div className="col-md-6">
                              <label className="form-label">Publication Date</label>
                              <input
                                type="date"
                                className="form-control"
                                value={bookForm.publicationDate}
                                onChange={(e) => setBookForm({ ...bookForm, publicationDate: e.target.value })}
                              />
                            </div>
                            <div className="col-md-4">
                              <label className="form-label">Edition</label>
                              <input
                                type="text"
                                className="form-control"
                                value={bookForm.edition}
                                onChange={(e) => setBookForm({ ...bookForm, edition: e.target.value })}
                              />
                            </div>
                            <div className="col-md-4">
                              <label className="form-label">Pages</label>
                              <input
                                type="number"
                                className="form-control"
                                value={bookForm.numberOfPages}
                                onChange={(e) => setBookForm({ ...bookForm, numberOfPages: e.target.value })}
                              />
                            </div>
                            <div className="col-md-4">
                              <label className="form-label">Cost</label>
                              <input
                                type="number"
                                className="form-control"
                                value={bookForm.cost}
                                onChange={(e) => setBookForm({ ...bookForm, cost: e.target.value })}
                              />
                            </div>
                            <div className="col-12">
                              <label className="form-label">Description</label>
                              <textarea
                                className="form-control"
                                rows="3"
                                value={bookForm.description}
                                onChange={(e) => setBookForm({ ...bookForm, description: e.target.value })}
                              ></textarea>
                            </div>
                            <div className="col-12 mt-3">
                              <button type="submit" className="btn btn-primary">
                                {isEditing ? "Update Book" : "Add Book"}
                              </button>
                            </div>
                          </div>
                        </div>
                      </div>
                    </form>
                  </div>
                </div>

                {/* Book List Table */}
                {books.length > 0 && (
                  <div className="table-responsive">
                    <table className="table table-hover">
                      <thead className="table-light">
                        <tr>
                          <th>Title</th>
                          <th>Author</th>
                          <th>Category</th>
                          <th>Actions</th>
                        </tr>
                      </thead>
                      <tbody>
                        {books.map((book) => (
                          <tr key={book.id}>
                            <td>{book.title}</td>
                            <td>{book.author}</td>
                            <td>{book.categoryId}</td>
                            <td>
                              <button className="btn btn-sm btn-outline-primary" onClick={() => editBook(book)}>
                                Edit
                              </button>
                              <button className="btn btn-sm btn-outline-danger" onClick={() => deleteBook(book.id)}>
                                Delete
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Categories Management */}
          {activeTab === "categories" && (
            <div>
              <h2>Manage Categories</h2>
              <input
                type="text"
                value={newCategory}
                onChange={(e) => setNewCategory(e.target.value)}
              />
              <button onClick={addCategory}>Add</button>
              <ul>
                {categories.map((c) => (
                  <li key={c.id}>
                    {c.name} <button onClick={() => removeCategory(c.id)}>x</button>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default AdminPanel;
