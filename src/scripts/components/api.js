import axios from 'axios';

const api = axios.create({
  baseURL: 'https://mesto.nomoreparties.co/v1/apf-cohort-202',
  headers: {
    authorization: '8c36e685-1fd8-4add-aa61-152e5f24c020',
    'Content-Type': 'application/json'
  }
});

export const getUserInfo = () => api.get('/users/me').then(res => res.data);
export const getCardList = () => api.get('/cards').then(res => res.data);
export const setUserInfo = ({ name, about }) => api.patch('/users/me', { name, about }).then(res => res.data);
export const updateUserAvatar = (avatar) => api.patch('/users/me/avatar', { avatar }).then(res => res.data);
export const addNewCard = ({ name, link }) => api.post('/cards', { name, link }).then(res => res.data);
export const deleteCard = (cardId) => api.delete(`/cards/${cardId}`).then(res => res.data);
export const changeLikeCardStatus = (cardId, isLiked) => {
  return isLiked 
    ? api.delete(`/cards/likes/${cardId}`).then(res => res.data)
    : api.put(`/cards/likes/${cardId}`).then(res => res.data);
};