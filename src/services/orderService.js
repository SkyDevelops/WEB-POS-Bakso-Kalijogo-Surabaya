import { addDoc, collection, onSnapshot, orderBy, query, serverTimestamp } from 'firebase/firestore'
import { db } from './firebase.js'

export async function createOrder(order) {
  const docRef = await addDoc(collection(db, 'orders'), {
    ...order,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  })

  return docRef.id
}

export function listenOrders(callback) {
  const ordersQuery = query(collection(db, 'orders'), orderBy('createdAt', 'desc'))
  return onSnapshot(ordersQuery, (snapshot) => {
    const orders = snapshot.docs.map((doc) => ({
      id: doc.id,
      ...doc.data(),
    }))

    callback(orders)
  })
}
