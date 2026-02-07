// Write your code here
import {Component} from 'react'
import Loader from 'react-loader-spinner'
import Cookies from 'js-cookie'
import {Link} from 'react-router-dom'

import {BsPlusSquare, BsDashSquare} from 'react-icons/bs'

import Header from '../Header'
import SimilarProductItem from '../SimilarProductItem'

import './index.css'

const apiStatusConstants = {
  initial: 'INITIAL',
  success: 'SUCCESS',
  failure: 'FAILURE',
  inProgress: 'IN_PROGRESS',
}

class ProductItem extends Component {
  state = {
    productItemList: {},
    similarProductsList: [],
    apiStatus: apiStatusConstants.initial,
    quantity: 1,
  }

  componentDidMount() {
    this.getProductItemData()
  }

  onClickIncrement = () => {
    this.setState(prevState => ({quantity: prevState.quantity + 1}))
  }

  onClickDecrement = () => {
    const {quantity} = this.state
    if (quantity > 1)
      this.setState(prevState => ({quantity: prevState.quantity - 1}))
  }

  getProductItemData = async () => {
    this.setState({apiStatus: apiStatusConstants.inProgress})
    const jwtToken = Cookies.get('jwt_token')
    const {match} = this.props
    const {params} = match
    const {id} = params
    const url = `https://apis.ccbp.in/products/${id}`
    const options = {
      headers: {
        Authorization: `Bearer ${jwtToken}`,
      },
      method: 'GET',
    }
    const response = await fetch(url, options)
    const data = await response.json()
    if (response.ok) {
      const updatedData = {
        id: data.id,
        imageUrl: data.image_url,
        title: data.title,
        price: data.price,
        description: data.description,
        brand: data.brand,
        totalReviews: data.total_reviews,
        rating: data.rating,
        availability: data.availability,
      }

      const updatedSimilarData = data.similar_products.map(each => ({
        id: each.id,
        imageUrl: each.image_url,
        title: each.title,
        style: each.style,
        price: each.price,
        description: each.description,
        brand: each.brand,
        totalReviews: each.total_reviews,
        rating: each.rating,
        availability: each.availability,
      }))
      this.setState({
        productItemList: updatedData,
        similarProductsList: updatedSimilarData,
        apiStatus: apiStatusConstants.success,
      })
    } else if (response.status === 404) {
      this.setState({
        apiStatus: apiStatusConstants.failure,
      })
    }
  }

  renderProductItemList = () => {
    const {productItemList, similarProductsList, quantity} = this.state
    const {
      imageUrl,
      title,
      price,
      description,
      brand,
      totalReviews,
      rating,
      availability,
    } = productItemList
    return (
      <div className="productItem-details-container">
        <div className="productItemList-container">
          <div className="product-image-container">
            <img src={imageUrl} alt="product" className="product-image" />
          </div>
          <div className="productitem-details">
            <h1 className="productitem-title">{title}</h1>
            <p className="productitem-price">Rs {price}/-</p>
            <div className="rating-reviews-container">
              <div className="rate-container">
                <p className="rating">{rating}</p>
                <img
                  src="https://assets.ccbp.in/frontend/react-js/star-img.png"
                  alt="star"
                  className="star"
                />
              </div>
              <p className="productitem-review">{totalReviews} Reviews</p>
            </div>
            <p className="productitem-description">{description}</p>
            <div className="label-value-container">
              <p className="label">Available:</p>
              <p className="value">{availability}</p>
            </div>

            <div className="label-value-container">
              <p className="label">Brand:</p>
              <p className="value">{brand}</p>
            </div>

            <hr className="seperator" />
            <div className="counter-container">
              <button
                type="button"
                className="count-button"
                onClick={this.onClickDecrement}
                data-testid="minus"
              >
                <BsDashSquare className="minus-icon" />
              </button>
              <p className="count">{quantity}</p>
              <button
                type="button"
                className="count-button"
                onClick={this.onClickIncrement}
                data-testid="plus"
              >
                <BsPlusSquare className="plus-icon" />
              </button>
            </div>
            <button type="button" className="addcart-button">
              ADD TO CART
            </button>
          </div>
        </div>
        <div className="similar-products-container">
          <h1 className="similar-products-header">Similar Products</h1>
          <ul className="similar-products-list">
            {similarProductsList.map(each => (
              <SimilarProductItem key={each.id} similarProductsData={each} />
            ))}
          </ul>
        </div>
      </div>
    )
  }

  renderProductItemDetailsFailureView = () => (
    <div className="error-view-container">
      <img
        src="https://assets.ccbp.in/frontend/react-js/nxt-trendz-error-view-img.png"
        alt="failure view"
        className="error-view-image"
      />
      <h1 className="error-view-heading">Product Not Found</h1>
      <Link to="/products" className="">
        <button type="button" className="continueShopping-btn">
          Continue Shopping
        </button>
      </Link>
    </div>
  )

  renderLoadingView = () => (
    <div data-testid="loader" className="productitem-loader-container">
      <Loader type="ThreeDots" color="#0b69ff" height={80} width={80} />
    </div>
  )

  renderProductsItemDetailsView = () => {
    const {apiStatus} = this.state

    switch (apiStatus) {
      case apiStatusConstants.inProgress:
        return this.renderLoadingView()
      case apiStatusConstants.failure:
        return this.renderProductItemDetailsFailureView()
      case apiStatusConstants.success:
        return this.renderProductItemList()
      default:
        return null
    }
  }

  render() {
    return (
      <div className="productitem-container">
        <Header />
        {this.renderProductsItemDetailsView()}
      </div>
    )
  }
}
export default ProductItem
