import { initializeApp } from "firebase/app";
import {
    getFirestore, collection, onSnapshot,
    addDoc, deleteDoc, doc,
    query, where, orderBy, serverTimestamp,
    getDoc, updateDoc
} from "firebase/firestore";
import {
    getAuth, createUserWithEmailAndPassword,
    signOut, signInWithEmailAndPassword,
    onAuthStateChanged
} from 'firebase/auth'

const firebaseConfig = {
    apiKey: "AIzaSyB01zw6FrwxudrRX2cDfVM01lTizTq9Jm4",
    authDomain: "testproject-96292.firebaseapp.com",
    databaseURL: "https://testproject-96292-default-rtdb.asia-southeast1.firebasedatabase.app",
    projectId: "testproject-96292",
    storageBucket: "testproject-96292.firebasestorage.app",
    messagingSenderId: "829402974953",
    appId: "1:829402974953:web:d6e698e604fbed9dc57e78",
    measurementId: "G-0WXP7QV3G0"
};

const app = initializeApp(firebaseConfig);

// Firestore service
const db = getFirestore(app, 'test-project-db');
const auth = getAuth()

const colRef = collection(db, "books")
// query part of a table 
const q = query(colRef, orderBy("createdAt"))

// realtime collection data
const unsubCol = onSnapshot(q, (snapshot) => {
    let books = []
    snapshot.docs.forEach((doc) => {
        books.push({...doc.data(), id: doc.id})
    })
    console.log(books)
}, (err) => {
    console.log(err.message)
})

// adding documents
const addBookForm = document.querySelector(".add")
addBookForm.addEventListener('submit', (e)=>{
    e.preventDefault()
    // add new document to a collection
    addDoc(colRef, {
        title: addBookForm.title.value,
        author: addBookForm.author.value,
        createdAt: serverTimestamp()
    })
    .then(() => {
        // clean form entries (to add in new data later)
        addBookForm.reset()
    })
})

// delete documents
const deleteBookForm = document.querySelector(".delete")
deleteBookForm.addEventListener('submit', (e) => {
    e.preventDefault()
    // document that we are deleting
    const docRef = doc(db, "books", deleteBookForm.id.value)
    deleteDoc(docRef)
        .then(() => {
            // clean form entries to enter new data later
            deleteBookForm.reset()
        })
})

// get a single document
const docRef = doc(db, "books", "yd6UjBNUxRBdARpeM1Js")
const unsubDoc = onSnapshot(docRef, (doc) => {
    console.log(doc.data())
    console.log(doc.id)
})

// update a document
const updateForm = document.querySelector(".update")
updateForm.addEventListener("submit", (e)=>{
    e.preventDefault()
    const docRef = doc(db, "books", updateForm.id.value)
    updateDoc(docRef, {
        title: "updated title"
    }).then(() => {
        updateForm.reset()
    })
})

// signing users up
const signupForm = document.querySelector(".signup")
signupForm.addEventListener('submit', (e)=>{
    e.preventDefault()
    // take out email and password
    const email = signupForm.email.value
    const password = signupForm.password.value
    
    createUserWithEmailAndPassword(auth, email, password)
        .then((cred) => {
            // console.log("user created: ", cred.user)
            signupForm.reset()
        }).catch((err) => {
            console.log(err.message)
        })
})

// logging in and out
const logoutButton = document.querySelector(".logout")
logoutButton.addEventListener('click', () => {
    signOut(auth)
        .then(() => {
            // console.log("the user signed out")
        })
        .catch((err) => {
            console.log(err.message)
        })
})

const loginForm = document.querySelector(".login")
loginForm.addEventListener("submit", (e)=>{
    e.preventDefault()
    const email = loginForm.email.value
    const password = loginForm.password.value 
    
    signInWithEmailAndPassword(auth, email, password)
        .then((cred) => {
            // console.log("user logged in: ", cred.user)
        })
        .catch((err) => {
            console.log(err.message)
        })
})

// subscribing to auth changes (login=>a function, logout=>another function, signup=>different function)
const unsubAuth = onAuthStateChanged(auth, (user) => {
    // user: null if user logouts
    console.log("user status changed: ", user)
})

// unsubscribing from changes (auth & db)
const unsubButton = document.querySelector(".unsub")
unsubButton.addEventListener("click", ()=>{
    console.log("unsubscribing")
    unsubCol()
    unsubDoc()
    unsubAuth()
})