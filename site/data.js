// All records are fictional; public information for the Spring 2027 planning sandbox.
export const term = "Spring 2027";
export const courses = [
 // Begin with a prerequisite-free starter; clients may use the first listing as an example.
 {id:"ART110",title:"Creative Studio",credits:3,prerequisites:[],days:["Tue","Thu"],start:"14:00",end:"15:15",mode:"In person",location:"Arts Studio 2",category:"Elective",description:"Experiment with visual storytelling, materials and collaborative making."},
 {id:"CS201",title:"Data Structures",credits:3,prerequisites:["CS101"],days:["Mon","Wed"],start:"10:00",end:"11:15",mode:"In person",location:"Cedar Hall 204",category:"Core",description:"Build practical tools for organizing and exploring data."},
 {id:"ENV120",title:"Coastal Futures",credits:3,prerequisites:[],days:["Mon","Wed"],start:"10:30",end:"11:45",mode:"Hybrid",location:"Marine Lab 101 + online",category:"Elective",description:"Explore the changing relationship between coastal communities and nature."},
 {id:"COM140",title:"Intercultural Communication",credits:3,prerequisites:[],days:["Tue","Thu"],start:"09:00",end:"10:15",mode:"In person",location:"Harbor Hall 108",category:"Elective",description:"Practice listening and communicating across cultures and contexts."},
 {id:"MATH210",title:"Applied Statistics",credits:4,prerequisites:["MATH101"],days:["Mon","Wed","Fri"],start:"13:00",end:"14:10",mode:"Hybrid",location:"Cedar Hall 110 + online",category:"Core",description:"Turn observations into evidence with statistical models and inference."},
 {id:"HIS130",title:"Cities & Society",credits:3,prerequisites:[],days:[],start:null,end:null,mode:"Online",location:"Online · asynchronous",category:"Elective",description:"Discover how cities shape everyday life. Study at your own pace."}
];
export const dates = [
 {date:"2027-01-11",title:"Course registration opens",detail:"Build your Spring 2027 schedule. This sandbox does not enroll you."},
 {date:"2027-01-25",title:"First day of classes",detail:"Teaching begins. Check your course locations before you arrive."},
 {date:"2027-02-05",title:"Add / drop & tuition deadline",detail:"Last day to change courses without a record; tuition is due."},
 {date:"2027-03-19",title:"Withdrawal deadline",detail:"Final day to withdraw with a W in this fictional term."}
];
export const dining = [
 {name:"Harbor Kitchen",location:"Student Commons · ground floor",hours:"Mon–Fri 07:30–19:00; Sat–Sun 10:00–17:00",menu:[{name:"Chickpea & spinach bowl",tags:["Vegan","Vegetarian","Halal"],allergens:["Sesame"]},{name:"Roasted vegetable pasta",tags:["Vegetarian"],allergens:["Wheat","Milk"]},{name:"Lemon herb chicken",tags:["Halal"],allergens:[]}]},
 {name:"Cedar Café",location:"Cedar Hall · entrance level",hours:"Mon–Fri 08:00–16:00; weekends closed",menu:[{name:"Tomato & basil soup",tags:["Vegan","Vegetarian"],allergens:[]},{name:"Cheese toastie",tags:["Vegetarian"],allergens:["Wheat","Milk"]}]}
];
export const guides = [
 {title:"Your student ID",location:"Welcome Desk · Harbor Hall",hours:"Mon–Fri 09:00–16:00",steps:"Bring your fictional enrollment confirmation to the desk. First card is free; replacement is $10 in this sandbox."},
 {title:"International student support",location:"Global Office · Harbor Hall 210",hours:"Mon–Fri 09:00–17:00",steps:"Drop in for orientation, arrival and campus support. Immigration and legal advice are not available in this demo."},
 {title:"Library essentials",location:"Lighthouse Library",hours:"Mon–Fri 08:00–22:00; Sat–Sun 10:00–18:00",steps:"Use a student ID to borrow up to 10 items for 21 days. Study spaces are first come, first served."}
];
