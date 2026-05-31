'use client';
import '../../styles/discover/discover.scss';

import { useRouter } from 'next/navigation';

import headlines from '../../components/discover/headlines.json' with { type: 'json' };
import CitizenReports from '../../components/discover/CitizenReports';
import SameStory from '@/components/discover/SameStory';

export default function Discover() {

    const router = useRouter();

    function getArticleId(article) {
        return btoa(article.url).replace(/[^a-zA-Z0-9]/g, '').slice(0, 16);
    }

    return (
        <div className='discover'>
            <h1>Welcome, <span className='username'>Vibhuv</span></h1>
            <p className='subtag'>Discover the important stories right now</p>

            <div className="headlinesScroll">
                {
                    headlines.map((x,i) => {
                        return (
                            <div className="headline" key={i}>
                                <img className='headlineImg' src={x.urlToImage}></img>
                                <p className='headlineText'>{x.title}</p>
                                <p className='content'>{x.content}</p>
                                <button onClick={() => {
                                    const id = getArticleId(x);
                                    sessionStorage.setItem(`article_${id}`, JSON.stringify(x));
                                    window.open(`/article/${id}`)
                                }}>Learn More</button>
                            </div>
                        )
                    })
                }
                
            </div>
            <SameStory/>
            <CitizenReports />
        </div>
        
    )
}