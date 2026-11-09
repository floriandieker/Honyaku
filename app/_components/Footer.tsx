export default function Footer(){
    return(
        <div className="bg-white p-8 grid grid-cols-2 gap-3 border-2 mt-5">
            <div>
                <h1>Navigation</h1>
                <ul className="list-disc">
                    <li>Home</li>
                    <li>Projects</li>
                    <li>Community</li>
                    <li>Japanese Library</li>
                </ul>
            </div>
                <div>
                <h1>Information</h1>
                <ul className="list-disc">
                    <li>About</li>
                    <li>Privacy Policy</li>
                    <li>Imprint</li>
                    <li>Contact</li>
                </ul>
            </div>
        </div>
    )
}