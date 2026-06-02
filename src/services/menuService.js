import { addDoc, collection, deleteDoc, doc, onSnapshot, orderBy, query, serverTimestamp, updateDoc } from 'firebase/firestore'
import { menuItems } from '../data.js'
import { db } from './firebase.js'

function normalizeMenu(docSnapshot) {
  const data = docSnapshot.data()
  return {
    id: docSnapshot.id,
    name: data.name || '',
    category: data.category || 'Lainnya',
    price: Number(data.price || 0),
    description: data.description || '',
    isAvailable: data.isAvailable !== false,
    createdAt: data.createdAt,
    updatedAt: data.updatedAt,
  }
}

export function listenMenus(callback) {
  const menusQuery = query(collection(db, 'menus'), orderBy('name', 'asc'))
  return onSnapshot(
    menusQuery,
    (snapshot) => {
      const menus = snapshot.docs.map(normalizeMenu)
      callback(menus.length ? menus : menuItems.map((menu) => ({ ...menu, isAvailable: true, isFallback: true })))
    },
    () => {
      callback(menuItems.map((menu) => ({ ...menu, isAvailable: true, isFallback: true })))
    },
  )
}

export async function createMenu(menu) {
  const docRef = await addDoc(collection(db, 'menus'), {
    name: menu.name.trim(),
    category: menu.category.trim(),
    price: Number(menu.price || 0),
    description: menu.description.trim(),
    isAvailable: menu.isAvailable !== false,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  })

  return docRef.id
}

export async function updateMenu(menuId, menu) {
  await updateDoc(doc(db, 'menus', menuId), {
    name: menu.name.trim(),
    category: menu.category.trim(),
    price: Number(menu.price || 0),
    description: menu.description.trim(),
    isAvailable: menu.isAvailable !== false,
    updatedAt: serverTimestamp(),
  })
}

export async function deleteMenu(menuId) {
  await deleteDoc(doc(db, 'menus', menuId))
}
