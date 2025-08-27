// frontend/src/ProductList.js
useEffect(() => {
    axios.get('http://localhost:5000/api/products')
        .then(res => setProducts(res.data));
}, []);