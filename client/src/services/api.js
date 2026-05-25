// client/src/services/api.js

/**
 * API Service
 * 
 * This service handles all API calls to the backend
 */

// Base API URL - change this to your backend URL
const API_BASE_URL = 'http://localhost/g59/server/api';

/**
 * Generic fetch wrapper with error handling
 */
async function fetchAPI(endpoint, options = {}) {
  const url = `${API_BASE_URL}${endpoint}`
  console.log(`🔍 Fetching from: ${url}`, options)
  try {
    const response = await fetch(`${API_BASE_URL}${endpoint}`, {
      ...options,
      headers: {
        'Content-Type': 'application/json',
        ...options.headers,
      },
    });

    if (!response.ok) {
      throw new Error(`API Error: ${response.status} ${response.statusText}`);
    }

    return await response.json();
  } catch (error) {
    console.error('API Request Failed:', error);
    throw error;
  }
}

/**
 * Product API methods
 */
export const productAPI = {
  // Get all products
  getAll: () => fetchAPI("/products/read.php"),

  // Get a single product by ID
  getById: (id) => fetchAPI(`/products/read_one.php?id=${id}`),

  // Create a new product
  create: (product) => fetchAPI('/products/create.php', {
    method: 'POST',
    body: JSON.stringify(product),
  }),

  // Update an existing product
  update: (product) => fetchAPI('/products/update.php', {
    method: 'PUT',
    body: JSON.stringify(product),
  }),

  // Delete a product
  delete: (id) => fetchAPI('/products/delete.php', {
    method: 'DELETE',
    body: JSON.stringify({ id }),
  }),

  // Search products
  search: (query) => fetchAPI(`/products/search.php?q=${encodeURIComponent(query)}`),

  // Get sales data for charts
  getSalesData: (period = 'month') => 
    fetchAPI(`/products/sales_data.php?period=${period}`),

  // Get sales by category for charts
  getSalesByCategory: (period = 'month') => 
    fetchAPI(`/products/sales_by_category.php?period=${period}`),

  // Get variants for a product
  getVariants: async (productId) => {
    try {
      const response = await fetch(`${API_BASE_URL}/products/variants.php?product_id=${productId}`)
      const data = await response.json();
      if (!response.ok) {
        throw new Error("Failed to fetch variants")
      }
      return data.records || []; // Adjust based on API response format
    } catch (error) {
      console.error("Error fetching variants:", error)
      throw error
    }
  },

  // Add a new variant
  addVariant: async (variant) => {
    try {
      console.log("Add Variant Payload:", variant);
      const response = await fetch(`${API_BASE_URL}/products/add_variant.php`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(variant),
      })

      if (!response.ok) {
        throw new Error("Failed to add variant")
      }

      return await response.json()
    } catch (error) {
      console.error("Error adding variant:", error)
      throw error
    }
  },

  // Update an existing variant
  updateVariant: async (variant) => {
    try {
      console.log("Update Variant Payload:", variant); // Debug log
      const response = await fetch(`${API_BASE_URL}/products/update_variant.php`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(variant), // Ensure the payload is serialized as JSON
      });
  
      if (!response.ok) {
        throw new Error("Failed to update variant");
      }
  
      return await response.json();
    } catch (error) {
      console.error("Error updating variant:", error);
      throw error;
    }
  },

  // Delete a variant
  deleteVariant: async (variantId) => {
    try {
      console.log("Deleting variant with ID:", variantId);
      const response = await fetch(`${API_BASE_URL}/products/delete_variant.php`, {
        method: "DELETE",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ id: variantId }),
      });
  
      if (!response.ok) {
        throw new Error(`Failed to delete variant: ${response.status} ${response.statusText}`);
      }
  
      const data = await response.json();
      return data;
    } catch (error) {
      console.error("Error deleting variant:", error);
      throw error;
    }
  },
}


/**
 * Category API methods
 */
export const categoryAPI = {
  // Get all categories
  getAll: () => fetchAPI('/categories/read.php'),
};

/**
 * Image upload function (uses FormData instead of JSON)
 */
export const uploadProductImage = async (imageFile) => {
  try {
    const formData = new FormData()
    formData.append("image", imageFile)

    const url = `${API_BASE_URL}/products/upload_image.php`
    console.log(`Uploading image to: ${url}`)

    const response = await fetch(url, {
      method: "POST",
      body: formData,
    })

    console.log(`Upload response status: ${response.status} ${response.statusText}`)

    if (!response.ok) {
      throw new Error(`Upload Error: ${response.status} ${response.statusText}`)
    }

    const data = await response.json()
    console.log("Upload response data:", data)
    return data
  } catch (error) {
    console.error("Image Upload Failed:", error)
    throw error
  }
}

